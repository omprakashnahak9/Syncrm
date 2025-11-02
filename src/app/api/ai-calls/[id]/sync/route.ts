import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

// POST - Sync call status from Bland.ai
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

    // Get the call from database
    const { data: call, error: callError } = await supabaseAdmin
      .from('AICall')
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (callError || !call) {
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    // Fetch latest status from Bland.ai
    const blandResponse = await fetch(
      `https://api.bland.ai/v1/calls/${call.blandCallId}`,
      {
        headers: {
          'Authorization': process.env.BLAND_AI_API_KEY || '',
        },
      }
    )

    if (!blandResponse.ok) {
      console.error('Failed to fetch from Bland.ai:', await blandResponse.text())
      return NextResponse.json(
        { error: "Failed to fetch call status from Bland.ai" },
        { status: 500 }
      )
    }

    const blandData = await blandResponse.json()
    
    // Update the call with latest data
    const updateData: any = {
      status: blandData.status || call.status,
      updatedAt: new Date().toISOString()
    }

    if (blandData.completed_at) {
      updateData.completedAt = blandData.completed_at
    }

    if (blandData.answered_by) {
      updateData.answeredBy = blandData.answered_by
    }

    if (blandData.call_length) {
      // Convert to integer seconds if it's a decimal (minutes)
      const callLength = typeof blandData.call_length === 'string' 
        ? parseFloat(blandData.call_length) 
        : blandData.call_length;
      
      // If less than 100, assume it's in minutes and convert to seconds
      updateData.callLength = callLength < 100 
        ? Math.round(callLength * 60) 
        : Math.round(callLength);
    }

    if (blandData.recording_url) {
      updateData.recordingUrl = blandData.recording_url
    }

    if (blandData.summary) {
      updateData.summary = blandData.summary
    }

    if (blandData.transcript) {
      updateData.transcript = blandData.transcript
    }

    if (blandData.analysis) {
      updateData.analysis = blandData.analysis
      updateData.callSuccessful = blandData.analysis.call_successful
      updateData.userEngaged = blandData.analysis.user_engaged
      updateData.userSentiment = blandData.analysis.user_sentiment
      
      if (blandData.analysis.next_steps) {
        updateData.nextSteps = blandData.analysis.next_steps
      }
    }

    const { error: updateError } = await supabaseAdmin
      .from('AICall')
      .update(updateData)
      .eq('id', id)

    if (updateError) {
      console.error('Error updating call:', updateError)
      return NextResponse.json(
        { error: "Failed to update call" },
        { status: 500 }
      )
    }

    // Save transcript to database if available
    if (blandData.transcript && Array.isArray(blandData.transcript)) {
      try {
        // Delete existing transcripts for this call
        await supabaseAdmin
          .from('CallTranscript')
          .delete()
          .eq('callId', id)

        // Insert new transcripts
        const transcriptRecords = blandData.transcript.map((item: any, index: number) => ({
          callId: id,
          speaker: item.user === 'assistant' ? 'ai' : 'human',
          text: item.text,
          timestamp: item.timestamp,
          sequenceNumber: index,
        }))

        await supabaseAdmin
          .from('CallTranscript')
          .insert(transcriptRecords)

        console.log(`✅ Saved ${transcriptRecords.length} transcript entries`)
      } catch (transcriptError) {
        console.error('Failed to save transcript:', transcriptError)
      }
    }

    // Automatically generate AI analysis if call is completed and has data
    let analysisResult = null
    if (updateData.status === 'completed' && (blandData.transcript || blandData.summary)) {
      try {
        console.log('🤖 Running AI analysis for call:', id)
        
        // Run AI analysis synchronously
        const analysisResponse = await fetch(`${request.nextUrl.origin}/api/ai-calls/${id}/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-call': 'true',
          },
        })

        if (analysisResponse.ok) {
          analysisResult = await analysisResponse.json()
          console.log('✅ AI analysis completed successfully')
        } else {
          const errorText = await analysisResponse.text()
          console.error('❌ AI analysis failed:', analysisResponse.status, errorText)
        }
      } catch (error) {
        console.error('❌ Failed to run AI analysis:', error)
        // Don't fail the sync if analysis fails
      }
    }

    return NextResponse.json({
      success: true,
      message: "Call synced successfully",
      call: { ...call, ...updateData },
      analysis: analysisResult
    })

  } catch (error) {
    console.error("Sync call error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
