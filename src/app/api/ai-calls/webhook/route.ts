import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import crypto from 'crypto'

// Webhook payload interface from Bland.ai
interface BlandWebhookPayload {
  call_id: string
  status: 'completed' | 'failed' | 'cancelled'
  answered_by?: 'human' | 'voicemail' | 'machine'
  call_length?: number
  recording_url?: string
  summary?: string
  transcript?: Array<{
    user: 'assistant' | 'human'
    text: string
    timestamp: number
  }>
  analysis?: {
    call_successful: boolean
    user_engaged: boolean
    user_sentiment: 'positive' | 'neutral' | 'negative'
    call_summary: string
    next_steps?: string[]
  }
  metadata?: {
    userId: string
    leadId?: string
    customerId?: string
    templateName?: string
  }
}

function verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
  if (!secret || !signature) return false
  
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get('x-bland-signature') || ''
    const webhookSecret = process.env.BLAND_AI_WEBHOOK_SECRET

    // Verify webhook signature if secret is configured
    if (webhookSecret && !verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      console.error('Invalid webhook signature')
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      )
    }

    const payload: BlandWebhookPayload = JSON.parse(rawBody)
    
    console.log('Received Bland.ai webhook:', {
      call_id: payload.call_id,
      status: payload.status,
      answered_by: payload.answered_by
    })

    // Find the AI call record
    const { data: aiCall, error: findError } = await supabaseAdmin
      .from('AICall')
      .select('*')
      .eq('blandCallId', payload.call_id)
      .single()

    if (findError || !aiCall) {
      console.error('AI call not found:', payload.call_id)
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: any = {
      status: payload.status,
      updatedAt: new Date().toISOString()
    }

    if (payload.status === 'completed' || payload.status === 'failed') {
      updateData.completedAt = new Date().toISOString()
    }

    if (payload.answered_by) {
      updateData.answeredBy = payload.answered_by
    }

    if (payload.call_length) {
      // Convert to integer seconds if it's a decimal (minutes)
      const callLength = typeof payload.call_length === 'string' 
        ? parseFloat(payload.call_length) 
        : payload.call_length;
      
      // If less than 100, assume it's in minutes and convert to seconds
      updateData.callLength = callLength < 100 
        ? Math.round(callLength * 60) 
        : Math.round(callLength);
    }

    if (payload.recording_url) {
      updateData.recordingUrl = payload.recording_url
    }

    if (payload.summary) {
      updateData.summary = payload.summary
    }

    if (payload.transcript) {
      updateData.transcript = payload.transcript
    }

    if (payload.analysis) {
      updateData.analysis = payload.analysis
      updateData.callSuccessful = payload.analysis.call_successful
      updateData.userEngaged = payload.analysis.user_engaged
      updateData.userSentiment = payload.analysis.user_sentiment
      
      if (payload.analysis.next_steps) {
        updateData.nextSteps = payload.analysis.next_steps
      }
    }

    // Update the AI call record
    const { error: updateError } = await supabaseAdmin
      .from('AICall')
      .update(updateData)
      .eq('id', aiCall.id)

    if (updateError) {
      console.error('Error updating AI call:', updateError)
      return NextResponse.json(
        { error: "Failed to update call" },
        { status: 500 }
      )
    }

    // Save transcript to database if available
    if (payload.transcript && Array.isArray(payload.transcript)) {
      try {
        // Delete existing transcripts for this call
        await supabaseAdmin
          .from('CallTranscript')
          .delete()
          .eq('callId', aiCall.id)

        // Insert new transcripts
        const transcriptRecords = payload.transcript.map((item, index) => ({
          callId: aiCall.id,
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
    if (payload.status === 'completed' && (payload.transcript || payload.summary)) {
      try {
        console.log('🤖 Triggering automatic AI analysis for call:', aiCall.id)
        
        // Get the base URL from the request
        const protocol = request.headers.get('x-forwarded-proto') || 'http'
        const host = request.headers.get('host') || 'localhost:3000'
        const baseUrl = `${protocol}://${host}`
        
        // Trigger AI analysis in the background (don't await to avoid blocking webhook)
        fetch(`${baseUrl}/api/ai-calls/${aiCall.id}/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-call': 'true',
          },
        })
          .then(res => {
            if (res.ok) {
              console.log('✅ AI analysis triggered successfully')
            } else {
              console.error('❌ AI analysis failed:', res.status, res.statusText)
            }
          })
          .catch(err => console.error('❌ Background AI analysis error:', err))
      } catch (error) {
        console.error('❌ Failed to trigger AI analysis:', error)
        // Don't fail the webhook if analysis fails
      }
    }

    // Create activity log entry
    let activityDescription = `AI call ${payload.status}`
    
    if (payload.status === 'completed') {
      const duration = payload.call_length ? ` (${Math.round(payload.call_length / 60)}m ${payload.call_length % 60}s)` : ''
      const sentiment = payload.analysis?.user_sentiment ? ` - ${payload.analysis.user_sentiment} sentiment` : ''
      activityDescription = `AI call completed${duration}${sentiment}`
    } else if (payload.status === 'failed') {
      activityDescription = `AI call failed - ${payload.answered_by || 'unknown reason'}`
    }

    await supabaseAdmin
      .from('ActivityLog')
      .insert({
        userId: aiCall.userId,
        type: 'AI Call Updated',
        description: activityDescription,
        entityType: aiCall.leadId ? 'lead' : aiCall.customerId ? 'customer' : 'call',
        entityId: aiCall.leadId || aiCall.customerId || aiCall.id
      })

    // Update lead/customer status based on call results
    if (payload.status === 'completed' && payload.analysis) {
      const { call_successful, user_engaged, user_sentiment } = payload.analysis

      if (aiCall.leadId && call_successful && user_engaged) {
        // Update lead status to contacted or qualified based on sentiment
        const newStatus = user_sentiment === 'positive' ? 'qualified' : 'contacted'
        
        await supabaseAdmin
          .from('Lead')
          .update({ 
            status: newStatus,
            updatedAt: new Date().toISOString()
          })
          .eq('id', aiCall.leadId)
      }
    }

    return NextResponse.json({
      success: true,
      message: "Webhook processed successfully"
    })

  } catch (error) {
    console.error("Webhook processing error:", error)
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    )
  }
}