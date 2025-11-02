import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// Get a single sale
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
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      sale,
    });
  } catch (error: any) {
    console.error('Get sale error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get sale' },
      { status: 500 }
    );
  }
}

// Update a sale
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const {
      customerName,
      customerEmail,
      customerPhone,
      paymentMethod,
      orderStatus,
      notes,
    } = body;

    // Build update object
    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (customerName !== undefined) updateData.customerName = customerName;
    if (customerEmail !== undefined) updateData.customerEmail = customerEmail;
    if (customerPhone !== undefined) updateData.customerPhone = customerPhone;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (orderStatus !== undefined) updateData.orderStatus = orderStatus;
    if (notes !== undefined) updateData.notes = notes;

    // Update sale
    const { data: sale, error } = await supabaseAdmin
      .from('Sale')
      .update(updateData)
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single();

    if (error || !sale) {
      return NextResponse.json(
        { error: 'Sale not found or update failed' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      sale,
    });
  } catch (error: any) {
    console.error('Update sale error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update sale' },
      { status: 500 }
    );
  }
}

// Delete a sale
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Delete sale items first (cascade should handle this, but being explicit)
    await supabaseAdmin
      .from('SaleItem')
      .delete()
      .eq('saleId', id);

    // Delete sale
    const { error } = await supabaseAdmin
      .from('Sale')
      .delete()
      .eq('id', id)
      .eq('userId', session.user.id);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete sale' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Sale deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete sale error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete sale' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
