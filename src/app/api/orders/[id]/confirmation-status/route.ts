/**
 * API endpoint to get order confirmation status
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: saleId } = await params;

    // Get sale with confirmation details
    const { data: sale, error: saleError } = await supabaseAdmin
      .from('Sale')
      .select('*')
      .eq('id', saleId)
      .eq('userId', session.user.id)
      .single();

    if (saleError || !sale) {
      return NextResponse.json(
        { error: 'Sale not found' },
        { status: 404 }
      );
    }

    // Get confirmation call details if exists
    let callDetails = null;
    if (sale.confirmationCallId) {
      const { data: call } = await supabaseAdmin
        .from('OrderConfirmationCall')
        .select('*')
        .eq('callId', sale.confirmationCallId)
        .single();

      callDetails = call;
    }

    // Get invoice details if exists
    let invoiceDetails = null;
    const { data: invoice } = await supabaseAdmin
      .from('Invoice')
      .select('*')
      .eq('saleId', saleId)
      .single();

    if (invoice) {
      invoiceDetails = invoice;
    }

    return NextResponse.json({
      success: true,
      order: {
        id: sale.id,
        saleNumber: sale.saleNumber,
        orderStatus: sale.orderStatus,
        confirmationCallId: sale.confirmationCallId,
        confirmationCallStatus: sale.confirmationCallStatus,
        confirmedAt: sale.confirmedAt,
        invoiceSentAt: sale.invoiceSentAt,
        completedAt: sale.completedAt,
      },
      call: callDetails,
      invoice: invoiceDetails,
    });
  } catch (error: any) {
    console.error('Get confirmation status error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to get confirmation status',
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
