import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// Generate invoices dynamically from Sales data
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const paymentStatus = searchParams.get('paymentStatus');

    // Fetch sales data with items
    let query = supabaseAdmin
      .from('Sale')
      .select(`
        *,
        items:SaleItem(*)
      `)
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false });

    // Filter by payment status if provided
    if (paymentStatus && paymentStatus !== 'all') {
      query = query.eq('paymentStatus', paymentStatus);
    }

    if (search) {
      query = query.or(
        `saleNumber.ilike.%${search}%,customerName.ilike.%${search}%,customerEmail.ilike.%${search}%`
      );
    }

    const { data: sales, error } = await query;

    if (error) {
      console.error('Error fetching sales:', error);
      return NextResponse.json(
        { error: 'Failed to fetch invoices' },
        { status: 500 }
      );
    }

    // Transform sales into invoice format
    const invoices = (sales || []).map((sale: any) => {
      // Determine invoice status based on payment and order status
      let invoiceStatus: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled' = 'pending';
      
      if (sale.paymentStatus === 'paid') {
        invoiceStatus = 'paid';
      } else if (sale.paymentStatus === 'pending') {
        // Check if overdue (more than 30 days old)
        const dueDate = new Date(sale.createdAt);
        dueDate.setDate(dueDate.getDate() + 30);
        invoiceStatus = new Date() > dueDate ? 'overdue' : 'pending';
      } else if (sale.orderStatus === 'Cancelled') {
        invoiceStatus = 'cancelled';
      }

      // Filter by status if provided
      if (status && status !== 'all' && invoiceStatus !== status) {
        return null;
      }

      return {
        id: sale.id,
        invoiceNumber: sale.saleNumber,
        customerName: sale.customerName,
        email: sale.customerEmail,
        amount: parseFloat(sale.total),
        status: invoiceStatus,
        orderStatus: sale.orderStatus || 'Order Created',
        date: sale.createdAt,
        dueDate: new Date(new Date(sale.createdAt).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        items: sale.items?.length || 0,
        paymentMethod: sale.paymentMethod || 'cash',
      };
    }).filter(Boolean); // Remove null entries from status filtering

    return NextResponse.json({
      success: true,
      invoices,
    });
  } catch (error: any) {
    console.error('Invoices API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
