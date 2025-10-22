import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

// GET - Fetch all AI calls for a lead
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

    const { data: calls, error } = await supabaseAdmin
      .from('AICall')
      .select('*')
      .eq('leadId', id)
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false })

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
    console.error("Get AI calls error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
