import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

// GET - Fetch all products
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let query = supabaseAdmin
      .from('Product')
      .select('*')
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false })

    if (category) {
      query = query.eq('category', category)
    }

    if (status) {
      query = query.eq('status', status)
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data: products, error } = await query

    if (error) {
      console.error('Error fetching products:', error)
      return NextResponse.json(
        { error: "Failed to fetch products" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      products: products || []
    })

  } catch (error) {
    console.error("Products API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Create new product
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, description, price, cost, category, stock, unit, status, imageUrl, minThreshold } = body

    if (!name || !price) {
      return NextResponse.json(
        { error: "Name and price are required" },
        { status: 400 }
      )
    }

    // Ensure default inventory location exists for this user
    // Use user-specific code to avoid global uniqueness constraint
    const defaultLocationCode = `DEFAULT-${session.user.id}`
    
    const { data: existingLocation } = await supabaseAdmin
      .from('InventoryLocation')
      .select('id')
      .eq('userId', session.user.id)
      .eq('code', defaultLocationCode)
      .maybeSingle()

    if (!existingLocation) {
      // Try to create default location
      const { error: locationError } = await supabaseAdmin
        .from('InventoryLocation')
        .insert({
          userId: session.user.id,
          name: 'Default Location',
          code: defaultLocationCode,
          type: 'warehouse',
          isActive: true
        })
      
      // Ignore duplicate key errors (23505) in case of race condition
      if (locationError && locationError.code !== '23505') {
        console.error('Error creating default location:', locationError)
      }
    }

    // Generate automatic SKU
    const generateSKU = async () => {
      // Get category prefix (first 3 letters uppercase)
      const categoryPrefix = category ? category.substring(0, 3).toUpperCase() : 'PRD';
      
      // Get count of existing products to generate sequential number
      const { count } = await supabaseAdmin
        .from('Product')
        .select('*', { count: 'exact', head: true })
        .eq('userId', session.user.id);
      
      const sequentialNumber = String((count || 0) + 1).padStart(5, '0');
      const timestamp = Date.now().toString().slice(-4);
      
      return `${categoryPrefix}-${sequentialNumber}-${timestamp}`;
    };

    const generatedSKU = await generateSKU();

    const { data: product, error } = await supabaseAdmin
      .from('Product')
      .insert({
        userId: session.user.id,
        name,
        description,
        sku: generatedSKU,
        price: parseFloat(price),
        cost: cost ? parseFloat(cost) : null,
        category,
        stock: stock || 0,
        unit: unit || 'pcs',
        status: status || 'active',
        minThreshold: minThreshold ? parseInt(minThreshold) : 20,
        imageUrl
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating product:', error)
      return NextResponse.json(
        { error: error.message || "Failed to create product" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      product
    })

  } catch (error) {
    console.error("Create product error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
