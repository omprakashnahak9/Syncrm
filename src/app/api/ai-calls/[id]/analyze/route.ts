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
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get call from database
    const { data: call, error } = await supabaseAdmin
      .from('AICall')
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (error || !call) {
      console.error('Call not found:', error)
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    console.log('=== CALL DATA FOR ANALYSIS ===')
    console.log('Call ID:', call.id)
    console.log('Has summary:', !!call.summary)
    console.log('Summary length:', call.summary?.length || 0)
    console.log('Summary preview:', call.summary?.substring(0, 100) || 'NONE')
    console.log('===============================')

    // Get transcript for more context
    const { data: transcripts } = await supabaseAdmin
      .from('CallTranscript')
      .select('*')
      .eq('callId', id)
      .order('sequenceNumber', { ascending: true })

    const transcriptText = transcripts
      ?.map(t => `${t.speaker === 'ai' ? 'AI' : 'Human'}: ${t.text}`)
      .join('\n') || ''

    console.log('=== TRANSCRIPT DATA ===')
    console.log('Transcript count:', transcripts?.length || 0)
    console.log('Transcript text length:', transcriptText.length)
    console.log('Transcript preview:', transcriptText.substring(0, 100) || 'NONE')
    console.log('=======================')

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

    console.log('✅ Proceeding with analysis...')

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

    console.log('Updating database with analysis:', {
      callSuccessful: analysis.callSuccessful,
      userEngaged: analysis.userEngaged,
      userSentiment: analysis.userSentiment,
      nextStepsType: typeof nextStepsText,
      nextStepsPreview: nextStepsText?.substring(0, 50)
    })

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
