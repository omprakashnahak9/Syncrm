import { NextResponse } from "next/server"

export async function GET() {
  const envVars = {
    NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    DATABASE_URL: !!process.env.DATABASE_URL,
    NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: !!process.env.NEXTAUTH_URL,
  }

  const missing = Object.entries(envVars)
    .filter(([key, exists]) => !exists)
    .map(([key]) => key)

  return NextResponse.json({
    success: missing.length === 0,
    message: missing.length === 0 
      ? "All environment variables are set!" 
      : `Missing environment variables: ${missing.join(', ')}`,
    envVars,
    missing
  })
}