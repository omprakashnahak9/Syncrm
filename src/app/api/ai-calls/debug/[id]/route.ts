import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { blandAI } from "@/lib/bland-ai"
import { supabaseAdmin } from "@/lib/supabase"

// Debug endpoint to check Bland.ai raw response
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
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (error || !call) {
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    // Fetch from Bland.ai
    let blandResponse = null
    let blandError = null

    if (call.blandCallId) {
      try {
        blandResponse = await blandAI.getCallStatus(call.blandCallId)
      } catch (error) {
        blandError = error instanceof Error ? error.message : 'Unknown error'
      }
    }

    return NextResponse.json({
      success: true,
      debug: {
        databaseCall: {
          id: call.id,
          blandCallId: call.blandCallId,
          status: call.status,
          recordingUrl: call.recordingUrl,
          duration: call.duration,
          summary: call.summary ? 'Present' : 'Missing'
        },
        blandAiResponse: blandResponse ? {
          call_id: blandResponse.call_id,
          status: blandResponse.status,
          recording_url: blandResponse.recording_url,
          call_length: blandResponse.call_length,
          has_transcript: !!blandResponse.transcript,
          has_analysis: !!blandResponse.analysis,
          answered_by: blandResponse.answered_by
        } : null,
        blandError,
        recommendations: {
          hasRecordingInDb: !!call.recordingUrl,
          hasRecordingInBland: !!blandResponse?.recording_url,
          shouldRefresh: !call.recordingUrl && call.status === 'completed',
          waitTime: call.status === 'completed' ? 'Wait 2-3 minutes after call completion' : 'Call must complete first'
        }
      }
    })

  } catch (error) {
    console.error("Debug API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    )
  }
}
