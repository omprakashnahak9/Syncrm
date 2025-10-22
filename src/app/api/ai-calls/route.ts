import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { blandAI } from "@/lib/bland-ai"
import { z } from "zod"

const initiateCallSchema = z.object({
  leadId: z.string().optional(),
  customerId: z.string().optional(),
  phoneNumber: z.string().min(10, "Valid phone number required"),
  templateId: z.string().optional(),
  customTask: z.string().optional(),
  voice: z.string().default('maya'),
  maxDuration: z.number().min(30).max(600).default(300),
})

// GET - Fetch all AI calls for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const { data: calls, error } = await supabaseAdmin
      .from('AICall')
      .select(`
        *,
        Lead:leadId (name, company),
        Customer:customerId (name, company)
      `)
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Error fetching AI calls:', error)
      return NextResponse.json(
        { error: "Failed to fetch AI calls" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      calls: calls || []
    })

  } catch (error) {
    console.error("AI Calls API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Initiate a new AI call
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = initiateCallSchema.parse(body)

    // Get call template or use custom task
    let task = validatedData.customTask
    let templateName = 'Custom Task'

    if (validatedData.templateId && !validatedData.customTask) {
      const { data: template, error: templateError } = await supabaseAdmin
        .from('CallTemplate')
        .select('*')
        .eq('id', validatedData.templateId)
        .eq('userId', session.user.id)
        .single()

      if (templateError || !template) {
        return NextResponse.json(
          { error: "Call template not found" },
          { status: 404 }
        )
      }

      task = template.task
      templateName = template.name
    }

    if (!task) {
      return NextResponse.json(
        { error: "Task or template required" },
        { status: 400 }
      )
    }

    // Validate lead or customer exists
    if (validatedData.leadId) {
      const { data: lead, error: leadError } = await supabaseAdmin
        .from('Lead')
        .select('id, name')
        .eq('id', validatedData.leadId)
        .eq('userId', session.user.id)
        .single()

      if (leadError || !lead) {
        return NextResponse.json(
          { error: "Lead not found" },
          { status: 404 }
        )
      }
    }

    if (validatedData.customerId) {
      const { data: customer, error: customerError } = await supabaseAdmin
        .from('Customer')
        .select('id, name')
        .eq('id', validatedData.customerId)
        .eq('userId', session.user.id)
        .single()

      if (customerError || !customer) {
        return NextResponse.json(
          { error: "Customer not found" },
          { status: 404 }
        )
      }
    }

    // Prepare webhook URL (only use if HTTPS or production)
    const baseUrl = process.env.NEXTAUTH_URL || ''
    const webhookUrl = baseUrl.startsWith('https://') 
      ? `${baseUrl}/api/ai-calls/webhook` 
      : undefined

    // Prepare Bland.ai call request
    const callRequest = {
      phone_number: validatedData.phoneNumber,
      task: task,
      voice: validatedData.voice,
      language: 'en',
      model: 'enhanced',
      max_duration: validatedData.maxDuration,
      answered_by_enabled: true,
      wait_for_greeting: true,
      record: true,
      amd: true,
      interruption_threshold: 100,
      voice_settings: {
        speed: 1.0,
        stability: 0.5,
        similarity_boost: 0.75,
      },
      ...(webhookUrl && { webhook: webhookUrl }),
      metadata: {
        userId: session.user.id,
        leadId: validatedData.leadId,
        customerId: validatedData.customerId,
        templateName,
      }
    }

    // Initiate call with Bland.ai
    const blandResponse = await blandAI.initiateCall(callRequest)

    // Save call record to database
    const { data: aiCall, error: dbError } = await supabaseAdmin
      .from('AICall')
      .insert({
        userId: session.user.id,
        leadId: validatedData.leadId,
        customerId: validatedData.customerId,
        blandCallId: blandResponse.call_id,
        phoneNumber: validatedData.phoneNumber,
        task: task,
        status: 'queued'
      })
      .select()
      .single()

    if (dbError) {
      console.error('Error saving AI call:', dbError)
      // Try to cancel the Bland.ai call if DB save failed
      try {
        await blandAI.cancelCall(blandResponse.call_id)
      } catch (cancelError) {
        console.error('Failed to cancel Bland.ai call after DB error:', cancelError)
      }
      
      return NextResponse.json(
        { error: "Failed to save call record" },
        { status: 500 }
      )
    }

    // Log activity
    await supabaseAdmin
      .from('ActivityLog')
      .insert({
        userId: session.user.id,
        type: 'AI Call Initiated',
        description: `AI call initiated to ${validatedData.phoneNumber} using "${templateName}"`,
        entityType: validatedData.leadId ? 'lead' : 'customer',
        entityId: validatedData.leadId || validatedData.customerId
      })

    return NextResponse.json({
      success: true,
      message: "AI call initiated successfully",
      call: aiCall,
      blandCallId: blandResponse.call_id,
      webhookEnabled: !!webhookUrl
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Initiate AI call error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}