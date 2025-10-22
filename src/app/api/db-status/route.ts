import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET() {
  try {
    // Test if User table exists
    const { data, error } = await supabase
      .from('User')
      .select('id')
      .limit(1)

    if (error) {
      if (error.message.includes('relation "User" does not exist')) {
        return NextResponse.json({
          status: "setup_required",
          message: "Database tables not created yet",
          instructions: [
            "1. Go to your Supabase dashboard",
            "2. Navigate to SQL Editor", 
            "3. Copy and paste the SQL from the setup page",
            "4. Click RUN to create the tables",
            "5. Refresh this page to test again"
          ]
        })
      }
      
      return NextResponse.json({
        status: "error",
        message: "Database connection error",
        error: error.message
      }, { status: 500 })
    }

    return NextResponse.json({
      status: "ready",
      message: "Database is ready! ✅ Using Supabase directly",
      tables_exist: true,
      connection_type: "supabase"
    })

  } catch (error) {
    return NextResponse.json({
      status: "error",
      message: "Connection failed",
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}