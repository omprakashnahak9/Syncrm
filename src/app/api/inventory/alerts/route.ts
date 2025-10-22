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
    const isResolved = searchParams.get('isResolved')
    const alertType = searchParams.get('alertType')
    const severity = searchParams.get('severity')

    let query = supabaseAdmin
      .from('InventoryAlert')
      .select(`
        *,
        product:Product(*),
        location:InventoryLocation(*)
      `)
      .eq('userId', session.user.id)
      .order('createdAt', { ascending: false })

    if (isResolved !== null) {
      query = query.eq('isResolved', isResolved === 'true')
    }
    if (alertType) query = query.eq('alertType', alertType)
    if (severity) query = query.eq('severity', severity)

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json({ success: true, alerts: data || [] })
  } catch (error) {
    console.error("Alerts API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
