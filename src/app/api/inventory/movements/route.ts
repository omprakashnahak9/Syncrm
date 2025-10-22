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
    const productId = searchParams.get('productId')
    const locationId = searchParams.get('locationId')
    const movementType = searchParams.get('movementType')
    const limit = parseInt(searchParams.get('limit') || '50')

    let query = supabaseAdmin
      .from('InventoryMovement')
      .select(`
        *,
        product:Product(*),
        fromLocation:InventoryLocation!InventoryMovement_fromLocationId_fkey(*),
        toLocation:InventoryLocation!InventoryMovement_toLocationId_fkey(*)
      `)
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false })
      .limit(limit)

    if (productId) query = query.eq('productId', productId)
    if (movementType) query = query.eq('movementType', movementType)
    if (locationId) {
      query = query.or(`fromLocationId.eq.${locationId},toLocationId.eq.${locationId}`)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json({ success: true, movements: data || [] })
  } catch (error) {
    console.error("Movements API error:", error)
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
    const { 
      productId, 
      fromLocationId, 
      toLocationId, 
      movementType, 
      quantity, 
      unitCost,
      referenceType,
      referenceId,
      notes 
    } = body

    if (!productId || !movementType || !quantity) {
      return NextResponse.json(
        { error: "Product, movement type, and quantity are required" }, 
        { status: 400 }
      )
    }

    const totalCost = unitCost ? unitCost * quantity : null

    const { data, error } = await supabaseAdmin
      .from('InventoryMovement')
      .insert({
        userId: session.user.id,
        productId,
        fromLocationId,
        toLocationId,
        movementType,
        quantity,
        unitCost,
        totalCost,
        referenceType,
        referenceId,
        notes,
        performedBy: session.user.email
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, movement: data })
  } catch (error) {
    console.error("Create movement error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
