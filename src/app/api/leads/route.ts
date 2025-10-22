import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

const createLeadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  source: z.enum(['website', 'referral', 'cold_call', 'trade_show', 'advertisement', 'email_campaign', 'social_media', 'unknown']).default('unknown'),
  status: z.enum(['new', 'contacted', 'qualified', 'unqualified', 'converted']).default('new'),
  value: z.number().min(0, "Value must be positive").optional(),
})

// GET - Fetch all leads for the authenticated user
export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data: leads, error } = await supabaseAdmin
      .from('Lead')
      .select('*')
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false })

    if (error) {
      console.error('Error fetching leads:', error)
      return NextResponse.json(
        { error: "Failed to fetch leads" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      leads: leads || []
    })

  } catch (error) {
    console.error("Leads API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Create a new lead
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
    const validatedData = createLeadSchema.parse(body)

    const { data: lead, error } = await supabaseAdmin
      .from('Lead')
      .insert({
        userId: session.user.id,
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        company: validatedData.company,
        source: validatedData.source,
        status: validatedData.status,
        value: validatedData.value,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating lead:', error)
      return NextResponse.json(
        { error: "Failed to create lead" },
        { status: 500 }
      )
    }

    // Log activity
    await supabaseAdmin
      .from('ActivityLog')
      .insert({
        userId: session.user.id,
        type: 'Lead Created',
        description: `New lead "${validatedData.name}" added from ${validatedData.source}`,
        entityType: 'lead',
        entityId: lead.id
      })

    return NextResponse.json({
      success: true,
      message: "Lead created successfully",
      lead
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create lead error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}