import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

const updateLeadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  source: z.enum(['website', 'referral', 'cold_call', 'trade_show', 'advertisement', 'email_campaign', 'social_media', 'unknown']).optional(),
  status: z.enum(['new', 'contacted', 'qualified', 'unqualified', 'converted']).optional(),
  value: z.number().min(0, "Value must be positive").optional(),
})

// GET - Fetch a specific lead
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data: lead, error } = await supabaseAdmin
      .from('Lead')
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (error || !lead) {
      return NextResponse.json(
        { error: "Lead not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      lead
    })

  } catch (error) {
    console.error("Get lead error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT - Update a lead
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = updateLeadSchema.parse(body)

    // Check if lead exists and belongs to user
    const { data: existingLead, error: fetchError } = await supabaseAdmin
      .from('Lead')
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (fetchError || !existingLead) {
      return NextResponse.json(
        { error: "Lead not found" },
        { status: 404 }
      )
    }

    // Update the lead
    const { data: lead, error } = await supabaseAdmin
      .from('Lead')
      .update({
        ...validatedData,
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating lead:', error)
      return NextResponse.json(
        { error: "Failed to update lead" },
        { status: 500 }
      )
    }

    // Log activity
    await supabaseAdmin
      .from('ActivityLog')
      .insert({
        userId: session.user.id,
        type: 'Lead Updated',
        description: `Lead "${lead.name}" was updated`,
        entityType: 'lead',
        entityId: lead.id
      })

    return NextResponse.json({
      success: true,
      message: "Lead updated successfully",
      lead
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Update lead error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE - Delete a lead
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Check if lead exists and belongs to user
    const { data: existingLead, error: fetchError } = await supabaseAdmin
      .from('Lead')
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (fetchError || !existingLead) {
      return NextResponse.json(
        { error: "Lead not found" },
        { status: 404 }
      )
    }

    // Delete the lead
    const { error } = await supabaseAdmin
      .from('Lead')
      .delete()
      .eq('id', id)
      .eq('userId', session.user.id)

    if (error) {
      console.error('Error deleting lead:', error)
      return NextResponse.json(
        { error: "Failed to delete lead" },
        { status: 500 }
      )
    }

    // Log activity
    await supabaseAdmin
      .from('ActivityLog')
      .insert({
        userId: session.user.id,
        type: 'Lead Deleted',
        description: `Lead "${existingLead.name}" was deleted`,
        entityType: 'lead',
        entityId: existingLead.id
      })

    return NextResponse.json({
      success: true,
      message: "Lead deleted successfully"
    })

  } catch (error) {
    console.error("Delete lead error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}