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
    const lowStock = searchParams.get('lowStock')

    let query = supabaseAdmin
      .from('InventoryStock')
      .select(`
        *,
        product:Product(*),
        location:InventoryLocation(*)
      `)
      .eq('userId', session.user.id)
      .order('updatedAt', { ascending: false })

    if (productId) query = query.eq('productId', productId)
    if (locationId) query = query.eq('locationId', locationId)

    const { data, error } = await query

    if (error) throw error

    let stocks = data || []

    // Filter low stock items if requested
    if (lowStock === 'true') {
      stocks = stocks.filter(s => s.availableQuantity <= s.reorderPoint)
    }

    return NextResponse.json({ success: true, stocks })
  } catch (error) {
    console.error("Stock API error:", error)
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
    const { productId, locationId, quantity, minStockLevel, maxStockLevel, reorderPoint, reorderQuantity } = body

    if (!productId || !locationId) {
      return NextResponse.json({ error: "Product and location are required" }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('InventoryStock')
      .insert({
        userId: session.user.id,
        productId,
        locationId,
        quantity: quantity || 0,
        minStockLevel: minStockLevel || 10,
        maxStockLevel: maxStockLevel || 1000,
        reorderPoint: reorderPoint || 20,
        reorderQuantity: reorderQuantity || 50
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, stock: data })
  } catch (error) {
    console.error("Create stock error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
