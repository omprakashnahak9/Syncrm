import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { orderConfirmationService } from '@/lib/order-confirmation';

// Resend invoice email (generated from Sale data)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get sale with items (invoice is generated from this)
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

    // Prepare invoice data from sale
    const invoiceData = {
      invoiceNumber: sale.saleNumber,
      saleId: sale.id,
      customerName: sale.customerName,
      customerEmail: sale.customerEmail,
      customerPhone: sale.customerPhone,
      subtotal: parseFloat(sale.subtotal),
      tax: parseFloat(sale.tax || 0),
      discount: parseFloat(sale.discount || 0),
      total: parseFloat(sale.total),
      items: (sale.items || []).map((item: any) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice),
        total: parseFloat(item.total),
      })),
      createdAt: sale.createdAt,
    };

    // Send invoice email
    const emailSent = await orderConfirmationService.sendInvoiceEmail(invoiceData);

    if (emailSent) {
      return NextResponse.json({
        success: true,
        message: 'Invoice email sent successfully',
      });
    } else {
      return NextResponse.json(
        { error: 'Failed to send invoice email' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Resend invoice error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send invoice' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
