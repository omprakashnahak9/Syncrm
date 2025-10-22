import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function POST() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Delete all user data
    const [
      customersResult,
      leadsResult,
      ordersResult,
      invoicesResult,
      activitiesResult
    ] = await Promise.all([
      supabaseAdmin.from('Customer').delete().eq('userId', userId),
      supabaseAdmin.from('Lead').delete().eq('userId', userId),
      supabaseAdmin.from('Order').delete().eq('userId', userId),
      supabaseAdmin.from('Invoice').delete().eq('userId', userId),
      supabaseAdmin.from('ActivityLog').delete().eq('userId', userId)
    ])

    // Check for errors
    const errors = [
      customersResult.error,
      leadsResult.error,
      ordersResult.error,
      invoicesResult.error,
      activitiesResult.error
    ].filter(Boolean)

    if (errors.length > 0) {
      console.error("Errors during data reset:", errors)
      return NextResponse.json(
        { error: "Some data could not be deleted", details: errors },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "All your data has been reset successfully!"
    })

  } catch (error) {
    console.error("Data reset error:", error)
    return NextResponse.json(
      { error: "Failed to reset data" },
      { status: 500 }
    )
  }
}