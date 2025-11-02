/**
 * Bland.ai Webhook Handler for Order Confirmation
 * Receives callbacks from Bland.ai when order confirmation calls complete
 * Fetches call data from Bland.ai and uses Gemini AI to analyze customer response
 */

import { NextRequest, NextResponse } from 'next/server';
import { orderCallingService } from '@/lib/order-calling';
import { blandAI } from '@/lib/bland-ai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('Order confirmation webhook received:', {
      callId: body.call_id,
      status: body.status,
    });

    // Extract call data
    const callId = body.call_id;
    const status = body.status;

    // Only process completed calls
    if (status !== 'completed') {
      console.log(`Call ${callId} not completed yet, status: ${status}`);
      return NextResponse.json({
        success: true,
        message: 'Webhook received, call not completed yet',
      });
    }

    // Fetch complete call data from Bland.ai
    console.log(`Fetching call data from Bland.ai for call ${callId}...`);
    const callData = await blandAI.getCallStatus(callId);

    console.log('Call data received:', {
      callId: callData.call_id,
      status: callData.status,
      answeredBy: callData.answered_by,
      hasTranscript: !!callData.transcript,
      transcriptLength: callData.transcript?.length || 0,
    });

    // Check if call was answered by human
    if (callData.answered_by !== 'human') {
      console.log(`Call ${callId} not answered by human: ${callData.answered_by}`);
      // Treat as not confirmed if not answered by human
      const success = await orderCallingService.processCallCompletion(
        callId,
        false,
        callData.transcript,
        callData.recording_url,
        callData.call_length
      );

      return NextResponse.json({
        success: true,
        message: 'Call not answered by human, order not confirmed',
        confirmed: false,
        answeredBy: callData.answered_by,
      });
    }

    // Use Gemini AI to analyze the conversation
    const confirmed = await analyzeConversationWithGemini(callData);

    console.log(`Call ${callId} analyzed. Customer confirmed: ${confirmed}`);

    // Process the call completion
    const success = await orderCallingService.processCallCompletion(
      callId,
      confirmed,
      callData.transcript,
      callData.recording_url,
      callData.call_length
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
 * Analyze conversation using Gemini AI to determine if customer confirmed
 */
async function analyzeConversationWithGemini(
  callData: any
): Promise<boolean> {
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
      return blandAnalysis.call_successful && blandAnalysis.user_engaged;
    }

    // If no transcript or summary, default to not confirmed
    if (!transcriptText && !summary) {
      console.log('No transcript or summary available, defaulting to not confirmed');
      return false;
    }

    console.log('Analyzing conversation with Gemini AI...');

    // Use Gemini to analyze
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

    // Parse the JSON response
    const jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const analysis = JSON.parse(jsonText);

    console.log('Gemini analysis result:', analysis);

    return analysis.confirmed === true;
  } catch (error) {
    console.error('Error analyzing conversation with Gemini:', error);
    // Default to not confirmed if analysis fails
    return false;
  }
}

// Allow POST requests only
export const dynamic = 'force-dynamic';
