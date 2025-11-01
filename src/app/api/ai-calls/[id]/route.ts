import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { blandAI } from "@/lib/bland-ai"

// GET - Fetch specific AI call details with conversation
export async function GET(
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
      .select(`
        *,
        Lead:leadId (name, company, email),
        Customer:customerId (name, company, email)
      `)
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (error || !call) {
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    // Fetch latest status from Bland.ai if:
    // 1. Call is not completed/failed yet, OR
    // 2. Call is completed but we don't have recording URL yet
    const shouldFetchFromBland = call.blandCallId && (
      (call.status !== 'completed' && call.status !== 'failed') || 
      !call.recordingUrl
    )

    if (shouldFetchFromBland) {
      try {
        const blandStatus = await blandAI.getCallStatus(call.blandCallId)
        
        // Log the FULL Bland.ai response for debugging
        console.log('=== BLAND.AI FULL RESPONSE ===')
        console.log(JSON.stringify(blandStatus, null, 2))
        console.log('==============================')

        // Extract recording URL (try multiple possible field names)
        const recordingUrl = blandStatus.recording_url || 
                            (blandStatus as any).recordingUrl || 
                            (blandStatus as any).recording || 
                            (blandStatus as any).audio_url ||
                            null

        console.log('Extracted recording URL:', recordingUrl)

        // Update database with latest status
        const { data: updateData, error: updateError } = await supabaseAdmin
          .from('AICall')
          .update({
            status: blandStatus.status,
            callLength: blandStatus.call_length,
            recordingUrl: recordingUrl,
            summary: blandStatus.summary,
            answeredBy: blandStatus.answered_by,
            updatedAt: new Date().toISOString()
          })
          .eq('id', id)
          .select()

        if (updateError) {
          console.error('Error updating call in database:', updateError)
        } else {
          console.log('Successfully updated call in database:', updateData)
        }

        // Update call object with latest data
        call.status = blandStatus.status
        call.callLength = blandStatus.call_length
        call.duration = blandStatus.call_length // For backward compatibility
        call.recordingUrl = recordingUrl
        call.summary = blandStatus.summary
        call.answeredBy = blandStatus.answered_by

        // Save transcript if available
        if (blandStatus.transcript && blandStatus.transcript.length > 0) {
          // Delete old transcripts
          await supabaseAdmin
            .from('CallTranscript')
            .delete()
            .eq('callId', id)

          // Insert new transcripts
          const transcripts = blandStatus.transcript.map((entry, index) => ({
            callId: id,
            speaker: entry.user === 'assistant' ? 'ai' : 'human',
            text: entry.text,
            timestamp: entry.timestamp,
            sequenceNumber: index
          }))

          await supabaseAdmin
            .from('CallTranscript')
            .insert(transcripts)
        }

        // Save analysis if available
        if (blandStatus.analysis) {
          await supabaseAdmin
            .from('AICall')
            .update({
              callSuccessful: blandStatus.analysis.call_successful,
              userEngaged: blandStatus.analysis.user_engaged,
              userSentiment: blandStatus.analysis.user_sentiment,
              nextSteps: blandStatus.analysis.next_steps?.join(', ')
            })
            .eq('id', id)
        }
      } catch (blandError) {
        console.error('Error fetching Bland.ai status:', blandError)
        // Continue with database data if Bland.ai fetch fails
      }
    }

    // Fetch transcript from database
    const { data: transcripts } = await supabaseAdmin
      .from('CallTranscript')
      .select('*')
      .eq('callId', id)
      .order('sequenceNumber', { ascending: true })

    return NextResponse.json({
      success: true,
      call: {
        ...call,
        transcript: transcripts || []
      }
    })

  } catch (error) {
    console.error("Get AI call error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT - Update call notes or status manually
export async function PUT(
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

    const body = await request.json()
    const { notes } = body

    // Update call notes
    const { data: call, error } = await supabaseAdmin
      .from('AICall')
      .update({
        notes,
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating call notes:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      
      return NextResponse.json(
        { 
          error: "Failed to update call",
          message: error.message,
          details: error.details || error.hint,
          code: error.code
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      call
    })

  } catch (error) {
    console.error("Update AI call error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
