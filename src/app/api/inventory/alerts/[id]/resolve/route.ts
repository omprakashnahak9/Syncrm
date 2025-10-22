import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data, error } = await supabaseAdmin
      .from('InventoryAlert')
      .update({
        isResolved: true,
        resolvedAt: new Date().toISOString(),
        resolvedBy: session.user.email
      })
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, alert: data })
  } catch (error) {
    console.error("Resolve alert error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
