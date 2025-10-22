/**
 * Bland.ai Webhook Handler for Order Confirmation
 * Receives callbacks from Bland.ai when order confirmation calls complete
 */

import { NextRequest, NextResponse } from 'next/server';
import { orderCallingService } from '@/lib/order-calling';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('Order confirmation webhook received:', {
      callId: body.call_id,
      status: body.status,
    });

    // Validate webhook (optional - add signature verification if needed)
    const webhookSecret = process.env.BLAND_AI_WEBHOOK_SECRET;
    if (webhookSecret) {
      const signature = request.headers.get('x-bland-signature');
      // Add signature verification logic here if needed
    }

    // Extract call data
    const callId = body.call_id;
    const status = body.status;
    const transcript = body.transcript || [];
    const recordingUrl = body.recording_url;
    const callDuration = body.call_length;
    const metadata = body.metadata || {};

    // Only process completed calls
    if (status !== 'completed') {
      console.log(`Call ${callId} not completed yet, status: ${status}`);
      return NextResponse.json({
        success: true,
        message: 'Webhook received, call not completed yet',
      });
    }

    // Analyze transcript to determine if customer confirmed
    const confirmed = analyzeTranscriptForConfirmation(transcript);

    console.log(`Call ${callId} completed. Customer confirmed: ${confirmed}`);

    // Process the call completion
    const success = await orderCallingService.processCallCompletion(
      callId,
      confirmed,
      transcript,
      recordingUrl,
      callDuration
    );

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Order confirmation processed successfully',
        confirmed,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: 'Failed to process order confirmation',
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Order confirmation webhook error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Webhook processing failed',
      },
      { status: 500 }
    );
  }
}

/**
 * Analyze transcript to determine if customer confirmed the order
 */
function analyzeTranscriptForConfirmation(
  transcript: Array<{ user: string; text: string }>
): boolean {
  if (!transcript || transcript.length === 0) {
    return false;
  }

  // Keywords that indicate confirmation
  const confirmKeywords = [
    'yes',
    'yeah',
    'yep',
    'sure',
    'confirm',
    'confirmed',
    'okay',
    'ok',
    'correct',
    'right',
    'absolutely',
    'definitely',
    'proceed',
    'go ahead',
    'approve',
    'accept',
  ];

  // Keywords that indicate rejection
  const rejectKeywords = [
    'no',
    'nope',
    'cancel',
    'cancelled',
    'decline',
    'reject',
    'wrong',
    'incorrect',
    'mistake',
    "don't",
    'not',
  ];

  // Get all human responses
  const humanResponses = transcript
    .filter((entry) => entry.user === 'human' || entry.user === 'user')
    .map((entry) => entry.text.toLowerCase());

  // Check for confirmation or rejection keywords
  let confirmCount = 0;
  let rejectCount = 0;

  for (const response of humanResponses) {
    // Check for confirmation keywords
    for (const keyword of confirmKeywords) {
      if (response.includes(keyword)) {
        confirmCount++;
        break;
      }
    }

    // Check for rejection keywords
    for (const keyword of rejectKeywords) {
      if (response.includes(keyword)) {
        rejectCount++;
        break;
      }
    }
  }

  // If more confirmations than rejections, consider it confirmed
  // If equal or more rejections, consider it not confirmed
  return confirmCount > rejectCount;
}

// Allow POST requests only
export const dynamic = 'force-dynamic';
