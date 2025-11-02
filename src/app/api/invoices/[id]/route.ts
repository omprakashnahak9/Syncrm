import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// Generate invoice details dynamically from Sale data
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

    // Determine invoice status
    let invoiceStatus: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled' = 'pending';
    
    if (sale.paymentStatus === 'paid') {
      invoiceStatus = 'paid';
    } else if (sale.paymentStatus === 'pending') {
      const dueDate = new Date(sale.createdAt);
      dueDate.setDate(dueDate.getDate() + 30);
      invoiceStatus = new Date() > dueDate ? 'overdue' : 'pending';
    } else if (sale.orderStatus === 'Cancelled') {
      invoiceStatus = 'cancelled';
    }

    // Transform sale into invoice format
    const invoice = {
      id: sale.id,
      invoiceNumber: sale.saleNumber,
      customerName: sale.customerName,
      customerEmail: sale.customerEmail,
      customerPhone: sale.customerPhone,
      email: sale.customerEmail,
      amount: parseFloat(sale.total),
      subtotal: parseFloat(sale.subtotal),
      tax: parseFloat(sale.tax || 0),
      discount: parseFloat(sale.discount || 0),
      total: parseFloat(sale.total),
      status: invoiceStatus,
      date: sale.createdAt,
      dueDate: new Date(new Date(sale.createdAt).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      paymentMethod: sale.paymentMethod || 'cash',
      paymentStatus: sale.paymentStatus,
      orderStatus: sale.orderStatus,
      notes: sale.notes,
      items: sale.items || [],
    };

    return NextResponse.json({
      success: true,
      invoice,
    });
  } catch (error: any) {
    console.error('Get invoice error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get invoice' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
