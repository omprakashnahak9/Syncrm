/**
 * API endpoint to initiate order confirmation call
 * This can be called manually or automatically when an order is created
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { orderCallingService } from '@/lib/order-calling';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { saleId } = body;

    if (!saleId) {
      return NextResponse.json(
        { error: 'Sale ID is required' },
        { status: 400 }
      );
    }

    // Get sale details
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

    // Validate sale has required fields
    if (!sale.customerPhone) {
      return NextResponse.json(
        { error: 'Customer phone number is required for order confirmation' },
        { status: 400 }
      );
    }

    if (!sale.customerEmail) {
      return NextResponse.json(
        { error: 'Customer email is required for invoice delivery' },
        { status: 400 }
      );
    }

    // Check if call already initiated
    if (sale.confirmationCallId) {
      return NextResponse.json(
        {
          error: 'Order confirmation call already initiated',
          callId: sale.confirmationCallId,
        },
        { status: 400 }
      );
    }

    // Initiate order confirmation call
    const result = await orderCallingService.initiateOrderConfirmationCall({
      saleId: sale.id,
      customerName: sale.customerName,
      customerPhone: sale.customerPhone,
      orderNumber: sale.saleNumber,
      orderTotal: parseFloat(sale.total),
      userId: session.user.id,
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message,
        callId: result.callId,
        sale: {
          id: sale.id,
          saleNumber: sale.saleNumber,
          customerName: sale.customerName,
          total: sale.total,
        },
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.message,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Initiate order confirmation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to initiate order confirmation',
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
