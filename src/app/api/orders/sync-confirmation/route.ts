/**
 * Manual Order Confirmation Sync
 * Fetches call data from Bland.ai and analyzes it to update order status
 * Use this to manually sync orders that show "completed" but weren't processed
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { blandAI } from '@/lib/bland-ai';
import { orderCallingService } from '@/lib/order-calling';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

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

    // Check if sale has a confirmation call ID
    if (!sale.confirmationCallId) {
      return NextResponse.json(
        { error: 'No confirmation call found for this order' },
        { status: 400 }
      );
    }

    const callId = sale.confirmationCallId;

    console.log(`Syncing order confirmation for sale ${saleId}, call ${callId}`);

    // Fetch call data from Bland.ai
    const callData = await blandAI.getCallStatus(callId);

    console.log('Call data fetched:', {
      callId: callData.call_id,
      status: callData.status,
      answeredBy: callData.answered_by,
      hasTranscript: !!callData.transcript,
    });

    // Check if call is completed
    if (callData.status !== 'completed') {
      return NextResponse.json({
        success: false,
        message: `Call is not completed yet. Current status: ${callData.status}`,
        callStatus: callData.status,
      });
    }

    // Check if answered by human
    if (callData.answered_by !== 'human') {
      console.log(`Call not answered by human: ${callData.answered_by}`);
      
      // Update as not confirmed
      await orderCallingService.processCallCompletion(
        callId,
        false,
        callData.transcript,
        callData.recording_url,
        callData.call_length
      );

      return NextResponse.json({
        success: true,
        message: 'Call not answered by human, order marked as not confirmed',
        confirmed: false,
        answeredBy: callData.answered_by,
      });
    }

    // Analyze conversation with Gemini
    const confirmed = await analyzeConversationWithGemini(callData);

    console.log(`Analysis complete. Customer confirmed: ${confirmed}`);

    // Process the call completion
    const success = await orderCallingService.processCallCompletion(
      callId,
      confirmed,
      callData.transcript,
      callData.recording_url,
      callData.call_length
    );

    if (success) {
      // Get updated sale status
      const { data: updatedSale } = await supabaseAdmin
        .from('Sale')
        .select('orderStatus')
        .eq('id', saleId)
        .single();

      return NextResponse.json({
        success: true,
        message: 'Order confirmation synced successfully',
        confirmed,
        orderStatus: updatedSale?.orderStatus,
        callData: {
          callId: callData.call_id,
          status: callData.status,
          answeredBy: callData.answered_by,
          duration: callData.call_length,
        },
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
    console.error('Sync order confirmation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to sync order confirmation',
      },
      { status: 500 }
    );
  }
}

/**
 * Analyze conversation using Gemini AI
 */
async function analyzeConversationWithGemini(callData: any): Promise<boolean> {
  try {
    // Build transcript text
    const transcriptText = callData.transcript
      ?.map((entry: any) => {
        const speaker = entry.user === 'assistant' ? 'AI Assistant' : 'Customer';
        return `${speaker}: ${entry.text}`;
      })
      .join('\n') || '';

    // Get summary and analysis from Bland.ai
    const summary = callData.summary || callData.analysis?.call_summary || '';
    const blandAnalysis = callData.analysis || null;

    // If Bland.ai already analyzed and determined success, use that
    if (blandAnalysis && typeof blandAnalysis.call_successful === 'boolean') {
      console.log('Using Bland.ai analysis:', {
        callSuccessful: blandAnalysis.call_successful,
        userEngaged: blandAnalysis.user_engaged,
        sentiment: blandAnalysis.user_sentiment,
      });
      // If call was successful and user engaged positively, consider it confirmed
      return blandAnalysis.call_successful && blandAnalysis.user_engaged;
    }

    // If no transcript or summary, default to not confirmed
    if (!transcriptText && !summary) {
      console.log('No transcript or summary available, defaulting to not confirmed');
      return false;
    }

    console.log('Analyzing with Gemini:', {
      hasTranscript: !!transcriptText,
      hasSummary: !!summary,
      transcriptLength: transcriptText.length,
      summaryLength: summary.length,
    });

    const model = genAI.getGenerativeModel({ model: 'models/gemini-2.0-flash-exp' });

    const prompt = `Analyze this order confirmation phone call and determine if the customer CONFIRMED or CANCELLED the order.

${transcriptText ? `CONVERSATION TRANSCRIPT:\n${transcriptText}\n` : ''}
${summary ? `CALL SUMMARY:\n${summary}\n` : ''}

CONTEXT:
- This is an automated call asking the customer to confirm their order
- The AI asked the customer to say "yes" or "confirm" to approve the order
- The AI asked the customer to say "no" or "cancel" to decline the order

TASK:
Analyze the customer's responses and determine their intent. Return a JSON response with:
{
  "confirmed": boolean (true if customer confirmed, false if cancelled or unclear),
  "confidence": "high" | "medium" | "low",
  "reasoning": "brief explanation of the decision",
  "customerResponse": "summary of what the customer said"
}

RULES:
- If customer said YES, CONFIRM, OKAY, SURE, or similar positive affirmation → confirmed = true
- If customer said NO, CANCEL, DECLINE, or similar negative response → confirmed = false
- If customer was unclear, didn't respond, or call failed → confirmed = false
- If customer asked questions but didn't give clear answer → confirmed = false
- Be strict: only mark as confirmed if there's clear positive affirmation

Return ONLY valid JSON, no markdown or extra text.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const analysis = JSON.parse(jsonText);

    console.log('Gemini analysis:', analysis);

    return analysis.confirmed === true;
  } catch (error) {
    console.error('Error analyzing with Gemini:', error);
    return false;
  }
}

export const dynamic = 'force-dynamic';
