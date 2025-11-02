/**
 * Debug Call Data
 * View raw call data from Bland.ai for debugging
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { blandAI } from '@/lib/bland-ai';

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
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    if (!sale.confirmationCallId) {
      return NextResponse.json(
        { error: 'No confirmation call found for this order' },
        { status: 400 }
      );
    }

    // Fetch call data from Bland.ai
    const callData = await blandAI.getCallStatus(sale.confirmationCallId);

    return NextResponse.json({
      success: true,
      sale: {
        id: sale.id,
        saleNumber: sale.saleNumber,
        orderStatus: sale.orderStatus,
      },
      callData: callData,
      analysis: {
        hasTranscript: !!callData.transcript && callData.transcript.length > 0,
        transcriptLength: callData.transcript?.length || 0,
        hasSummary: !!callData.summary,
        hasAnalysis: !!callData.analysis,
        answeredBy: callData.answered_by,
        status: callData.status,
      },
    });
  } catch (error: any) {
    console.error('Debug call error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch call data',
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
