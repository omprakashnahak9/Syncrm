import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if this is an internal call from webhook
    const isInternalCall = request.headers.get('x-internal-call') === 'true'
    
    // Only require auth for external calls
    if (!isInternalCall) {
      const session = await auth()
      
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        )
      }
    }

    // Get call from database (no user filter for internal calls)
    const query = supabaseAdmin
      .from('AICall')
      .select('*')
      .eq('id', id)
    
    // Only filter by userId for external calls
    if (!isInternalCall) {
      const session = await auth()
      if (session?.user?.id) {
        query.eq('userId', session.user.id)
      }
    }
    
    const { data: call, error } = await query.single()

    if (error || !call) {
      console.error('Call not found:', error)
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    // Get transcript for more context
    const { data: transcripts } = await supabaseAdmin
      .from('CallTranscript')
      .select('*')
      .eq('callId', id)
      .order('sequenceNumber', { ascending: true })

    const transcriptText = transcripts
      ?.map(t => `${t.speaker === 'ai' ? 'AI' : 'Human'}: ${t.text}`)
      .join('\n') || ''

    // Check if we have either summary or transcript
    if (!call.summary && !transcriptText) {
      console.error('❌ No data available for analysis')
      return NextResponse.json(
        { 
          error: "No summary or transcript available to analyze",
          debug: {
            hasSummary: !!call.summary,
            hasTranscript: !!transcriptText,
            transcriptCount: transcripts?.length || 0
          }
        },
        { status: 400 }
      )
    }

    // Use Gemini to analyze the call - try different models
    const modelsToTry = [
      'models/gemini-2.5-flash',      // Stable, fast (recommended)
      'models/gemini-flash-latest',   // Always latest
      'models/gemini-2.5-pro',        // More powerful
      'models/gemini-2.0-flash'       // Fallback
    ]
    
    let model = null
    for (const modelName of modelsToTry) {
      try {
        model = genAI.getGenerativeModel({ model: modelName })
        break
      } catch {
        continue
      }
    }
    
    if (!model) {
      return NextResponse.json(
        { error: "No working Gemini model found" },
        { status: 500 }
      )
    }

    const prompt = `Analyze this sales/outreach call and provide a structured analysis.

${call.summary ? `CALL SUMMARY:\n${call.summary}\n` : ''}

${transcriptText ? `FULL TRANSCRIPT:\n${transcriptText}\n` : ''}

${!call.summary && !transcriptText ? 'ERROR: No data available to analyze' : ''}

Based on the summary and transcript, provide a JSON response with the following structure:
{
  "callSuccessful": boolean (true if the call achieved its objective - e.g., scheduled meeting, got commitment, expressed interest, provided contact info),
  "userEngaged": boolean (true if the user actively participated, asked questions, or showed interest),
  "userSentiment": "positive" | "neutral" | "negative" (overall tone and attitude of the user),
  "nextSteps": ["step 1", "step 2", ...] (array of recommended follow-up actions),
  "keyInsights": ["insight 1", "insight 2", ...] (important takeaways from the call),
  "reasoning": "brief explanation of the analysis"
}

IMPORTANT: 
- Be generous with "callSuccessful" - if the user showed ANY interest, agreed to anything, or provided contact info, mark as true
- "userEngaged" should be true if they responded meaningfully, not just yes/no answers
- Consider the context: expressing interest, agreeing to receive info, or scheduling a session = successful call
- Return ONLY valid JSON, no markdown or extra text`

    const result = await model.generateContent(prompt)
    const response = result.response
    const text = response.text()

    // Parse the JSON response
    let analysis
    try {
      // Remove markdown code blocks if present
      const jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      analysis = JSON.parse(jsonText)
    } catch (parseError) {
      console.error('Failed to parse AI response:', text)
      return NextResponse.json(
        { error: "Failed to parse AI analysis", details: text },
        { status: 500 }
      )
    }

    // Update the call with the new analysis
    // Convert nextSteps array to a simple string to avoid array type issues
    const nextStepsText = Array.isArray(analysis.nextSteps) 
      ? analysis.nextSteps.join('\n')
      : (analysis.nextSteps || null)

    const { data: updatedCall, error: updateError } = await supabaseAdmin
      .from('AICall')
      .update({
        callSuccessful: analysis.callSuccessful,
        userEngaged: analysis.userEngaged,
        userSentiment: analysis.userSentiment,
        nextSteps: nextStepsText,
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating call analysis:', updateError)
      console.error('Update error details:', {
        code: updateError.code,
        message: updateError.message,
        details: updateError.details,
        hint: updateError.hint
      })
      return NextResponse.json(
        { 
          error: "Failed to update call analysis",
          details: updateError.message,
          code: updateError.code
        },
        { status: 500 }
      )
    }

    // Update lead status based on AI analysis results
    if (call.leadId && call.status === 'completed') {
      try {
        let newLeadStatus = 'contacted' // Default status after call
        
        // Determine status based on AI analysis
        if (analysis.callSuccessful && analysis.userEngaged) {
          // If call was successful and user engaged, upgrade status
          if (analysis.userSentiment === 'positive') {
            newLeadStatus = 'qualified'
          } else if (analysis.userSentiment === 'neutral') {
            newLeadStatus = 'contacted'
          } else {
            newLeadStatus = 'contacted' // Even negative sentiment means we contacted them
          }
        } else if (analysis.userEngaged) {
          // User engaged but call not successful
          newLeadStatus = 'contacted'
        } else {
          // User didn't engage much
          newLeadStatus = 'contacted'
        }

        console.log(`📊 Updating lead status to: ${newLeadStatus}`, {
          leadId: call.leadId,
          callSuccessful: analysis.callSuccessful,
          userEngaged: analysis.userEngaged,
          sentiment: analysis.userSentiment
        })

        const { error: leadUpdateError } = await supabaseAdmin
          .from('Lead')
          .update({ 
            status: newLeadStatus,
            updatedAt: new Date().toISOString()
          })
          .eq('id', call.leadId)

        if (leadUpdateError) {
          console.error('❌ Failed to update lead status:', leadUpdateError)
        } else {
          console.log(`✅ Lead status updated to: ${newLeadStatus}`)
        }
      } catch (leadError) {
        console.error('❌ Error updating lead status:', leadError)
        // Don't fail the analysis if lead update fails
      }
    }

    return NextResponse.json({
      success: true,
      analysis: {
        ...analysis,
        callId: id
      },
      call: updatedCall
    })

  } catch (error) {
    console.error("Analyze call error:", error)
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}
