import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const isActive = searchParams.get('isActive')

    let query = supabaseAdmin
      .from('InventoryLocation')
      .select('*')
      .eq('userId', session.user.id)
      .order('name', { ascending: true })

    if (type) query = query.eq('type', type)
    if (isActive !== null) query = query.eq('isActive', isActive === 'true')

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json({ success: true, locations: data || [] })
  } catch (error) {
    console.error("Locations API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, code, type, address, contactPerson, contactPhone, isActive } = body

    if (!name || !code) {
      return NextResponse.json({ error: "Name and code are required" }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('InventoryLocation')
      .insert({
        userId: session.user.id,
        name,
        code,
        type: type || 'warehouse',
        address,
        contactPerson,
        contactPhone,
        isActive: isActive !== false
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, location: data })
  } catch (error) {
    console.error("Create location error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
