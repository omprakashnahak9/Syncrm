import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// Generate PDF invoice from Sale data
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get sale with items
    const { data: sale, error } = await supabaseAdmin
      .from('Sale')
      .select(`
        *,
        items:SaleItem(*)
      `)
      .eq('id', id)
      .eq('userId', session.user.id)
      .single();

    if (error || !sale) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Generate HTML invoice
    const html = generateInvoiceHTML(sale);

    // For now, return HTML that can be printed as PDF
    // In production, you'd use a library like puppeteer or jsPDF
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `inline; filename="invoice-${sale.saleNumber}.html"`,
      },
    });
  } catch (error: any) {
    console.error('Generate invoice PDF error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate invoice PDF' },
      { status: 500 }
    );
  }
}

function generateInvoiceHTML(sale: any): string {
  const items = sale.items || [];
  const itemsHTML = items
    .map(
      (item: any) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.productName}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${parseFloat(item.unitPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${parseFloat(item.total).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
  `
    )
    .join('');

  const date = new Date(sale.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const dueDate = new Date(
    new Date(sale.createdAt).getTime() + 30 * 24 * 60 * 60 * 1000
  ).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${sale.saleNumber}</title>
  <style>
    @media print {
      body { margin: 0; }
      .no-print { display: none; }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 2px solid #3b82f6;
    }
    .company-info h1 {
      margin: 0 0 10px 0;
      color: #3b82f6;
      font-size: 28px;
    }
    .invoice-info {
      text-align: right;
    }
    .invoice-info h2 {
      margin: 0 0 10px 0;
      font-size: 24px;
      color: #1f2937;
    }
    .details-section {
      display: flex;
      justify-content: space-between;
      margin-bottom: 40px;
    }
    .section {
      flex: 1;
    }
    .section h3 {
      margin: 0 0 10px 0;
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      color: #6b7280;
    }
    .section p {
      margin: 5px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    thead {
      background-color: #f3f4f6;
    }
    th {
      padding: 12px;
      text-align: left;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      color: #6b7280;
      border-bottom: 2px solid #e5e7eb;
    }
    th:nth-child(2), th:nth-child(3), th:nth-child(4) {
      text-align: right;
    }
    th:nth-child(2) {
      text-align: center;
    }
    .totals {
      margin-left: auto;
      width: 300px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e5e7eb;
    }
    .totals-row.total {
      font-size: 18px;
      font-weight: 700;
      border-top: 2px solid #1f2937;
      border-bottom: 2px solid #1f2937;
      margin-top: 10px;
      padding-top: 12px;
      padding-bottom: 12px;
    }
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 14px;
    }
    .print-button {
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 24px;
      background-color: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .print-button:hover {
      background-color: #2563eb;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status-paid {
      background-color: #d1fae5;
      color: #065f46;
    }
    .status-pending {
      background-color: #fef3c7;
      color: #92400e;
    }
  </style>
</head>
<body>
  <button class="print-button no-print" onclick="window.print()">Print / Save as PDF</button>
  
  <div class="header">
    <div class="company-info">
      <h1>SyncRM Enterprise</h1>
      <p>Your Business Address</p>
      <p>City, State ZIP</p>
      <p>Phone: (555) 123-4567</p>
      <p>Email: info@syncrm.com</p>
    </div>
    <div class="invoice-info">
      <h2>INVOICE</h2>
      <p><strong>Invoice #:</strong> ${sale.saleNumber}</p>
      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Due Date:</strong> ${dueDate}</p>
      <p><span class="status-badge status-${sale.paymentStatus}">${sale.paymentStatus.toUpperCase()}</span></p>
    </div>
  </div>

  <div class="details-section">
    <div class="section">
      <h3>Bill To</h3>
      <p><strong>${sale.customerName}</strong></p>
      <p>${sale.customerEmail}</p>
      ${sale.customerPhone ? `<p>${sale.customerPhone}</p>` : ''}
    </div>
    <div class="section">
      <h3>Payment Method</h3>
      <p>${sale.paymentMethod.toUpperCase()}</p>
      ${sale.notes ? `<p style="margin-top: 20px;"><strong>Notes:</strong><br>${sale.notes}</p>` : ''}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Item Description</th>
        <th>Quantity</th>
        <th>Unit Price</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHTML}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <span>Subtotal:</span>
      <span>₹${parseFloat(sale.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
    </div>
    ${
      sale.discount > 0
        ? `
    <div class="totals-row">
      <span>Discount:</span>
      <span>-₹${parseFloat(sale.discount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
    </div>
    `
        : ''
    }
    ${
      sale.tax > 0
        ? `
    <div class="totals-row">
      <span>Tax:</span>
      <span>₹${parseFloat(sale.tax).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
    </div>
    `
        : ''
    }
    <div class="totals-row total">
      <span>Total:</span>
      <span>₹${parseFloat(sale.total).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
    </div>
  </div>

  <div class="footer">
    <p>Thank you for your business!</p>
    <p>For questions about this invoice, please contact us at info@syncrm.com</p>
  </div>

  <script>
    // Auto-print on load (optional)
    // window.onload = function() { window.print(); }
  </script>
</body>
</html>
  `;
}

export const dynamic = 'force-dynamic';
