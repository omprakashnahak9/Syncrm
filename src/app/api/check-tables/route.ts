import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  try {
    // Query to get all tables in the public schema
    const { data: tables, error } = await supabaseAdmin
      .rpc('exec_sql', {
        sql: `
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public'
          ORDER BY table_name;
        `
      })

    if (error) {
      // Fallback: Try to check specific tables
      const tablesToCheck = [
        'User', 'Account', 'Session', 'VerificationToken',
        'Lead', 'Customer', 'Product', 'Inventory',
        'AICall', 'CallTranscript', 'CallTemplate',
        'ActivityLog', 'Order', 'Invoice'
      ]

      const tableStatus: Record<string, boolean> = {}

      for (const tableName of tablesToCheck) {
        try {
          const { error: checkError } = await supabaseAdmin
            .from(tableName)
            .select('*')
            .limit(1)
          
          tableStatus[tableName] = !checkError
        } catch {
          tableStatus[tableName] = false
        }
      }

      return NextResponse.json({
        success: true,
        method: 'fallback',
        message: 'Checked tables individually',
        tables: tableStatus,
        missingTables: Object.entries(tableStatus)
          .filter(([_, exists]) => !exists)
          .map(([name]) => name),
        existingTables: Object.entries(tableStatus)
          .filter(([_, exists]) => exists)
          .map(([name]) => name)
      })
    }

    return NextResponse.json({
      success: true,
      method: 'query',
      tables: tables || [],
      count: tables?.length || 0
    })
  } catch (error) {
    console.error("Check tables error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      hint: "Could not query database tables. Check your database connection."
    }, { status: 500 })
  }
}
