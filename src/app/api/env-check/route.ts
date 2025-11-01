import { NextResponse } from "next/server"

export async function GET() {
  const envVars = {
    // Required
    NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    DATABASE_URL: !!process.env.DATABASE_URL,
    NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: !!process.env.NEXTAUTH_URL,
    
    // AI Features
    BLAND_AI_API_KEY: !!process.env.BLAND_AI_API_KEY,
    GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
    
    // Email (Optional)
    GMAIL_USER: !!process.env.GMAIL_USER,
    GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
  }

  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'DATABASE_URL',
    'NEXTAUTH_SECRET',
    'NEXTAUTH_URL',
  ]

  const aiFeatures = [
    'BLAND_AI_API_KEY',
    'GEMINI_API_KEY',
  ]

  const missing = Object.entries(envVars)
    .filter(([key, exists]) => !exists && required.includes(key))
    .map(([key]) => key)

  const missingAI = Object.entries(envVars)
    .filter(([key, exists]) => !exists && aiFeatures.includes(key))
    .map(([key]) => key)

  const isHttps = process.env.NEXTAUTH_URL?.startsWith('https://') || false

  return NextResponse.json({
    success: missing.length === 0,
    message: missing.length === 0 
      ? "All required environment variables are set!" 
      : `Missing required variables: ${missing.join(', ')}`,
    envVars,
    missing,
    warnings: {
      missingAI: missingAI.length > 0 ? `AI features disabled. Missing: ${missingAI.join(', ')}` : null,
      notHttps: !isHttps ? 'NEXTAUTH_URL is not HTTPS. Webhooks will be disabled.' : null,
    },
    deployment: {
      nodeEnv: process.env.NODE_ENV,
      isProduction: process.env.NODE_ENV === 'production',
      nextauthUrl: process.env.NEXTAUTH_URL,
      isHttps,
    }
  })
}