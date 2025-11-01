import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  try {
    console.log("Testing Supabase connection...")
    
    // Test database connection
    const { data, error, count } = await supabaseAdmin
      .from('User')
      .select('id, email, name', { count: 'exact' })
      .limit(5)

    if (error) {
      console.error("Database connection error:", error)
      return NextResponse.json({
        success: false,
        error: "Database connection failed",
        details: {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        }
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      userCount: count,
      sampleUsers: data?.map(u => ({ id: u.id, email: u.email, name: u.name })) || [],
      config: {
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        hasServiceRoleKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      }
    })

  } catch (error) {
    console.error("Test auth error:", error)
    return NextResponse.json({
      success: false,
      error: "Exception occurred",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
