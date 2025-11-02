import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// Cancel a sale/invoice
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

    // Update sale status to cancelled
    const { data: sale, error } = await supabaseAdmin
      .from('Sale')
      .update({ 
        orderStatus: 'Cancelled',
        updatedAt: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single();

    if (error || !sale) {
      return NextResponse.json(
        { error: 'Sale not found or cancellation failed' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      sale,
    });
  } catch (error: any) {
    console.error('Cancel sale error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to cancel sale' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
