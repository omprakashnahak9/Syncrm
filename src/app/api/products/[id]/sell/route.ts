import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

// POST - Sell product (reduce stock automatically)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { quantity, referenceType, referenceId, notes } = body

    if (!quantity || quantity <= 0) {
      return NextResponse.json(
        { error: "Valid quantity is required" },
        { status: 400 }
      )
    }

    // Get current product stock
    const { data: product, error: productError } = await supabaseAdmin
      .from('Product')
      .select('stock, name')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (productError || !product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      )
    }

    // Check if enough stock available
    if (product.stock < quantity) {
      return NextResponse.json(
        { error: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}` },
        { status: 400 }
      )
    }

    // Use the database function to reduce stock
    const { data, error } = await supabaseAdmin.rpc('reduce_product_stock', {
      p_product_id: id,
      p_quantity: quantity,
      p_user_id: session.user.id,
      p_reference_type: referenceType || 'sale',
      p_reference_id: referenceId || null,
      p_notes: notes || `Sold ${quantity} units of ${product.name}`
    })

    if (error) {
      console.error('Error reducing stock:', error)
      return NextResponse.json(
        { error: error.message || "Failed to reduce stock" },
        { status: 500 }
      )
    }

    // Get updated product
    const { data: updatedProduct } = await supabaseAdmin
      .from('Product')
      .select('*')
      .eq('id', id)
      .single()

    return NextResponse.json({
      success: true,
      message: `Successfully sold ${quantity} units`,
      product: updatedProduct
    })

  } catch (error) {
    console.error("Sell product error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
