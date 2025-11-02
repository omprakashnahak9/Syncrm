import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// Update payment status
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
    const { paymentStatus } = body;

    if (!paymentStatus || !['paid', 'pending', 'failed'].includes(paymentStatus)) {
      return NextResponse.json(
        { error: 'Invalid payment status' },
        { status: 400 }
      );
    }

    // Update sale payment status
    const { data: sale, error } = await supabaseAdmin
      .from('Sale')
      .update({ 
        paymentStatus,
        updatedAt: new Date().toISOString(),
      })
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
    console.error('Update payment status error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update payment status' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
