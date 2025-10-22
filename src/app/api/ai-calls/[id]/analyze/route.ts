import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { analyzeCallSummary } from "@/lib/gemini"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if this is an internal call (from webhook/sync) or external
    const isInternalCall = request.headers.get('x-internal-call') === 'true';
    
    let userId: string | undefined;
    
    if (!isInternalCall) {
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        );
      }
      userId = session.user.id;
    }

    // Get call from database
    let query = supabaseAdmin
      .from('AICall')
      .select(`
        *,
        Lead:leadId (*)
      `)
      .eq('id', id);
    
    // Only filter by userId if this is an external call
    if (userId) {
      query = query.eq('userId', userId);
    }
    
    const { data: call, error } = await query.single();

    if (error || !call) {
      console.error('Call query failed:', { 
        callId: id, 
        userId, 
        error: error?.message,
        code: error?.code 
      });
      
      // Check if call exists without userId filter
      if (userId) {
        const { data: callCheck } = await supabaseAdmin
          .from('AICall')
          .select('id, userId')
          .eq('id', id)
          .single();
        
        if (callCheck) {
          console.error('Call exists but userId mismatch:', {
            callUserId: callCheck.userId,
            sessionUserId: userId,
            match: callCheck.userId === userId
          });
        }
      }
      
      return NextResponse.json(
        { error: "Call not found or access denied" },
        { status: 404 }
      )
    }

    if (!call.summary && !call.transcript) {
      return NextResponse.json(
        { error: "No summary or transcript available for analysis" },
        { status: 400 }
      )
    }

    // Prepare comprehensive call information for Gemini
    const callInfo = {
      callId: call.blandCallId,
      duration: call.callLength ? `${Math.floor(call.callLength / 60)}m ${call.callLength % 60}s` : 'Unknown',
      status: call.status,
      answeredBy: call.answeredBy || 'Unknown',
      callSuccessful: call.callSuccessful,
      phoneNumber: call.phoneNumber,
      task: call.task,
      summary: call.summary,
      leadInfo: call.Lead ? {
        name: call.Lead.fullName || call.Lead.name || 'Unknown',
        currentStatus: call.Lead.status
      } : null
    };

    // Get transcript text
    let transcriptText = '';
    if (call.transcript) {
      if (Array.isArray(call.transcript)) {
        transcriptText = call.transcript
          .map((entry: any) => `${entry.user || entry.speaker || 'Speaker'}: ${entry.text || entry.message || entry.content}`)
          .join('\n');
      } else if (typeof call.transcript === 'string') {
        transcriptText = call.transcript;
      }
    }

    // Analyze with Gemini AI - pass all call details
    const analysis = await analyzeCallSummary(
      call.summary || 'No summary available',
      transcriptText,
      callInfo
    )

    // Store full analysis in JSONB field
    const analysisData = {
      sentiment: analysis.sentiment,
      keyPoints: analysis.keyInsights,
      actionItems: analysis.nextSteps,
      callQuality: analysis.leadQuality,
      customerInterest: `${analysis.interestLevel}/10 - ${analysis.conversionProbability}% conversion probability`,
      nextSteps: analysis.nextSteps,
    };

    // Update call with analysis
    await supabaseAdmin
      .from('AICall')
      .update({
        analysis: analysisData,
        callSuccessful: analysis.conversionProbability > 50,
        userEngaged: analysis.interestLevel >= 6,
        userSentiment: analysis.sentiment,
        nextSteps: analysis.nextSteps,
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)

    // Update lead status if recommended
    if (call.Lead && analysis.recommendedStatus !== call.Lead.status) {
      await supabaseAdmin
        .from('Lead')
        .update({
          status: analysis.recommendedStatus,
          updatedAt: new Date().toISOString()
        })
        .eq('id', call.leadId)

      // Log activity
      await supabaseAdmin
        .from('ActivityLog')
        .insert({
          userId: call.userId,
          type: 'Lead Status Updated',
          description: `AI analysis updated lead status to "${analysis.recommendedStatus}"`,
          entityType: 'lead',
          entityId: call.leadId
        })
    }

    // Auto-create Notion-like note with call details
    if (call.leadId) {
      const noteContent = `AI Call Summary - ${new Date().toLocaleString()}

Call Information
Phone Number: ${call.phoneNumber}
Duration: ${call.callLength ? `${Math.floor(call.callLength / 60)} minutes ${call.callLength % 60} seconds` : 'Not available'}
Call Status: ${call.status === 'completed' ? 'Completed' : call.status}
Answered By: ${call.answeredBy === 'human' ? 'Human' : call.answeredBy || 'Unknown'}

AI-Powered Analysis

Overall Assessment
- Customer Sentiment: ${analysis.sentiment === 'positive' ? 'Positive' : analysis.sentiment === 'negative' ? 'Negative' : 'Neutral'}
- Lead Quality: ${analysis.leadQuality === 'hot' ? 'Hot Lead' : analysis.leadQuality === 'warm' ? 'Warm Lead' : 'Cold Lead'}
- Interest Level: ${analysis.interestLevel}/10 ${analysis.interestLevel >= 7 ? '(High Interest)' : analysis.interestLevel >= 4 ? '(Moderate Interest)' : '(Low Interest)'}
- Conversion Probability: ${analysis.conversionProbability}% ${analysis.conversionProbability >= 70 ? '(Excellent)' : analysis.conversionProbability >= 40 ? '(Good)' : '(Needs Work)'}
- Urgency Level: ${analysis.urgency === 'high' ? 'High Priority' : analysis.urgency === 'medium' ? 'Medium Priority' : 'Low Priority'}

Call Summary
${call.summary || 'No summary available'}

Key Insights
${analysis.keyInsights && analysis.keyInsights.length > 0 && analysis.keyInsights[0] !== 'Analysis unavailable' 
  ? analysis.keyInsights.map((insight, i) => `${i + 1}. ${insight}`).join('\n')
  : 'The call was brief and ended before detailed insights could be gathered. The customer acknowledged the introduction but the conversation was cut short.'}

Recommended Next Steps
${analysis.nextSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

Recommended Lead Status
Update Status To: ${analysis.recommendedStatus.charAt(0).toUpperCase() + analysis.recommendedStatus.slice(1)}

Auto-generated by AI analysis on ${new Date().toLocaleString()}`

      await supabaseAdmin
        .from('LeadNote')
        .insert({
          leadId: call.leadId,
          userId: call.userId,
          title: `AI Call Analysis - ${new Date().toLocaleDateString()}`,
          content: noteContent,
          type: 'call_summary',
          isPinned: true,
          tags: ['ai-analysis', 'call-summary', analysis.leadQuality]
        })
    }

    return NextResponse.json({
      success: true,
      analysis,
      statusUpdated: analysis.recommendedStatus !== call.Lead?.status,
      noteCreated: !!call.leadId
    })

  } catch (error) {
    console.error("AI analysis error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
