import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get total stock value
    const { data: stocks } = await supabaseAdmin
      .from('InventoryStock')
      .select('quantity, product:Product(cost)')
      .eq('userId', session.user.id)

    const totalStockValue = stocks?.reduce((sum, stock: any) => {
      const cost = stock.product?.cost || 0
      return sum + (stock.quantity * cost)
    }, 0) || 0

    // Get low stock count
    const { data: lowStockItems } = await supabaseAdmin
      .from('InventoryStock')
      .select('*')
      .eq('userId', session.user.id)

    const lowStockCount = lowStockItems?.filter(
      s => s.availableQuantity <= s.reorderPoint
    ).length || 0

    // Get active alerts count
    const { count: activeAlertsCount } = await supabaseAdmin
      .from('InventoryAlert')
      .select('*', { count: 'exact', head: true })
      .eq('userId', session.user.id)
      .eq('isResolved', false)

    // Get recent movements
    const { data: recentMovements } = await supabaseAdmin
      .from('InventoryMovement')
      .select('movementType, quantity, createdAt')
      .eq('userId', session.user.id)
      .gte('createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('createdAt', { ascending: false })

    // Get locations count
    const { count: locationsCount } = await supabaseAdmin
      .from('InventoryLocation')
      .select('*', { count: 'exact', head: true })
      .eq('userId', session.user.id)
      .eq('isActive', true)

    // Get total products with stock
    const { count: productsWithStock } = await supabaseAdmin
      .from('InventoryStock')
      .select('productId', { count: 'exact', head: true })
      .eq('userId', session.user.id)
      .gt('quantity', 0)

    return NextResponse.json({
      success: true,
      analytics: {
        totalStockValue: Math.round(totalStockValue * 100) / 100,
        lowStockCount,
        activeAlertsCount: activeAlertsCount || 0,
        locationsCount: locationsCount || 0,
        productsWithStock: productsWithStock || 0,
        recentMovements: recentMovements || []
      }
    })
  } catch (error) {
    console.error("Analytics API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
