import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

const updateNoteSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  type: z.enum(['note', 'task', 'meeting', 'call_summary']).optional(),
  isPinned: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
})

// PATCH - Update a note
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; noteId: string }> }
) {
  try {
    const { id, noteId } = await params
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = updateNoteSchema.parse(body)

    const { data: note, error } = await supabaseAdmin
      .from('LeadNote')
      .update({
        ...validatedData,
        updatedAt: new Date().toISOString()
      })
      .eq('id', noteId)
      .eq('leadId', id)
      .eq('userId', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating note:', error)
      return NextResponse.json(
        { error: "Failed to update note" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      note
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Update note error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE - Delete a note
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; noteId: string }> }
) {
  try {
    const { id, noteId } = await params
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { error } = await supabaseAdmin
      .from('LeadNote')
      .delete()
      .eq('id', noteId)
      .eq('leadId', id)
      .eq('userId', session.user.id)

    if (error) {
      console.error('Error deleting note:', error)
      return NextResponse.json(
        { error: "Failed to delete note" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Note deleted successfully"
    })

  } catch (error) {
    console.error("Delete note error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
