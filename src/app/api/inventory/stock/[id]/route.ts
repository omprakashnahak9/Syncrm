import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { data, error } = await supabaseAdmin
      .from('InventoryStock')
      .update({ ...body, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, stock: data })
  } catch (error) {
    console.error("Update stock error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
