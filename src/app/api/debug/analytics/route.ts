import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Get raw data from database
    const [
      customersResult,
      leadsResult,
      ordersResult,
      invoicesResult,
    ] = await Promise.all([
      supabaseAdmin.from('Customer').select('*').eq('userId', userId),
      supabaseAdmin.from('Lead').select('*').eq('userId', userId),
      supabaseAdmin.from('Order').select('*').eq('userId', userId),
      supabaseAdmin.from('Invoice').select('*').eq('userId', userId),
    ])

    return NextResponse.json({
      userId,
      rawData: {
        customers: customersResult.data || [],
        leads: leadsResult.data || [],
        orders: ordersResult.data || [],
        invoices: invoicesResult.data || [],
      },
      errors: {
        customers: customersResult.error,
        leads: leadsResult.error,
        orders: ordersResult.error,
        invoices: invoicesResult.error,
      },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error("Debug API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch debug data", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}