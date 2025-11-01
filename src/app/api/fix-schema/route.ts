import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// This endpoint provides instructions to add the missing notes column
// The actual SQL must be run in Supabase SQL Editor for security
export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized - Please log in first" },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Instructions to fix the notes column issue",
      instructions: [
        "1. Go to https://supabase.com/dashboard",
        "2. Select your project",
        "3. Click 'SQL Editor' in the left sidebar",
        "4. Click 'New Query'",
        "5. Paste the SQL below",
        "6. Click 'Run' or press Ctrl+Enter"
      ],
      sql: `-- Add notes column to AICall table
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- Add index for better performance (optional)
CREATE INDEX IF NOT EXISTS "AICall_userId_createdAt_idx" 
ON "AICall"("userId", "createdAt" DESC);`,
      verifyUrl: "/api/check-schema",
      documentation: "/QUICK_FIX_NOTES.md"
    })
  } catch (error) {
    console.error("Fix schema error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
