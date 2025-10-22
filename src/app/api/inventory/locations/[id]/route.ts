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
      .from('InventoryLocation')
      .update({ ...body, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .eq('userId', session.user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, location: data })
  } catch (error) {
    console.error("Update location error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { error } = await supabaseAdmin
      .from('InventoryLocation')
      .delete()
      .eq('id', id)
      .eq('userId', session.user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete location error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
