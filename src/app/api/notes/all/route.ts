import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

// GET - Fetch all notes for the current user across all leads
export async function GET(request: NextRequest) {
  try {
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
    console.error("Get all notes error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
