/**
 * Get Order Call Transcript
 * Fetches and displays the call transcript for debugging
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { blandAI } from '@/lib/bland-ai';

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
        { status: 404 }
      );
    }

    // Fetch call data from Bland.ai
    const callData = await blandAI.getCallStatus(sale.confirmationCallId);

    // Format transcript for display
    const formattedTranscript = callData.transcript?.map((entry: any) => ({
      speaker: entry.user === 'assistant' ? 'AI Assistant' : 'Customer',
      text: entry.text,
      timestamp: entry.timestamp,
    })) || [];

    return NextResponse.json({
      success: true,
      sale: {
        id: sale.id,
        saleNumber: sale.saleNumber,
        customerName: sale.customerName,
        orderStatus: sale.orderStatus,
      },
      call: {
        callId: callData.call_id,
        status: callData.status,
        answeredBy: callData.answered_by,
        duration: callData.call_length,
        recordingUrl: callData.recording_url,
      },
      transcript: formattedTranscript,
      transcriptText: formattedTranscript
        .map((t: any) => `${t.speaker}: ${t.text}`)
        .join('\n'),
    });
  } catch (error: any) {
    console.error('Get call transcript error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to get call transcript',
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
