import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

const noteSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, "Content required"),
  type: z.enum(['note', 'task', 'meeting', 'call_summary']).default('note'),
  isPinned: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
})

// GET - Fetch all notes for a lead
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

    const { data: notes, error } = await supabaseAdmin
      .from('LeadNote')
      .select('*')
      .eq('leadId', id)
      .eq('userId', session.user.id)
      .order('isPinned', { ascending: false })
      .order('createdAt', { ascending: false })

    if (error) {
      console.error('Error fetching notes:', error)
      return NextResponse.json(
        { error: "Failed to fetch notes" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      notes: notes || []
    })

  } catch (error) {
    console.error("Get notes error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Create a new note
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

    const body = await request.json()
    const validatedData = noteSchema.parse(body)

    const { data: note, error } = await supabaseAdmin
      .from('LeadNote')
      .insert({
        leadId: id,
        userId: session.user.id,
        ...validatedData
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating note:', error)
      return NextResponse.json(
        { error: "Failed to create note" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      note
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create note error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
