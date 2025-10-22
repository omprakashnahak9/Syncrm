import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

// POST - Restock product (increase stock automatically)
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

    // Get product name
    const { data: product, error: productError } = await supabaseAdmin
      .from('Product')
      .select('name')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (productError || !product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      )
    }

    // Use the database function to increase stock
    const { data, error } = await supabaseAdmin.rpc('increase_product_stock', {
      p_product_id: id,
      p_quantity: quantity,
      p_user_id: session.user.id,
      p_reference_type: referenceType || 'purchase',
      p_reference_id: referenceId || null,
      p_notes: notes || `Restocked ${quantity} units of ${product.name}`
    })

    if (error) {
      console.error('Error increasing stock:', error)
      return NextResponse.json(
        { error: error.message || "Failed to increase stock" },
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
      message: `Successfully restocked ${quantity} units`,
      product: updatedProduct
    })

  } catch (error) {
    console.error("Restock product error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
