import { NextResponse } from "next/server"
import { supabase, supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  const results = {
    success: false,
    message: "",
    supabase: { connected: false, userCount: 0, error: null as string | null },
    instructions: ""
  }

  // Test Supabase connection
  try {
    const { data, error, count } = await supabase
      .from('User')
      .select('id', { count: 'exact' })
      .limit(1)

    if (error) {
      results.supabase.error = error.message
      if (error.message.includes("relation") && error.message.includes("does not exist")) {
        results.instructions = "User table doesn't exist. Please run the SQL migration in your Supabase dashboard."
      }
    } else {
      results.supabase.connected = true
      results.supabase.userCount = count || 0
    }
  } catch (error) {
    results.supabase.error = error instanceof Error ? error.message : "Unknown error"
  }

  // Determine overall success
  results.success = results.supabase.connected

  if (results.success) {
    results.message = `🎉 Supabase connection working! Found ${results.supabase.userCount} users.`
  } else if (results.instructions) {
    results.message = "⚠️ Database setup incomplete"
  } else {
    results.message = "❌ Supabase connection failed"
  }

  return NextResponse.json(results, { 
    status: results.success ? 200 : 500 
  })
}