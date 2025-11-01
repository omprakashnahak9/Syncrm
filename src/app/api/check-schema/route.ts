import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  try {
    // Try to query AICall table
    const { data, error } = await supabaseAdmin
      .from('AICall')
      .select('*')
      .limit(1)

    if (error) {
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      })
    }

    const columns = data && data.length > 0 ? Object.keys(data[0]) : []
    const hasNotesColumn = columns.includes('notes')

    return NextResponse.json({
      success: true,
      tableExists: true,
      hasData: data && data.length > 0,
      columns,
      hasNotesColumn,
      message: hasNotesColumn 
        ? '✅ notes column exists!' 
        : '❌ notes column is MISSING! Run the SQL migration.',
      sqlToFix: hasNotesColumn ? null : 'ALTER TABLE "AICall" ADD COLUMN "notes" TEXT;'
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
