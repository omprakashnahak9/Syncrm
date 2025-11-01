import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const blandApiKey = process.env.BLAND_AI_API_KEY || ''
    const nextAuthUrl = process.env.NEXTAUTH_URL || ''
    const isHttps = nextAuthUrl.startsWith('https://')

    const diagnostics = {
      timestamp: new Date().toISOString(),
      environment: {
        nodeEnv: process.env.NODE_ENV,
        isProduction: process.env.NODE_ENV === 'production',
      },
      configuration: {
        blandApiKeyConfigured: !!blandApiKey,
        blandApiKeyLength: blandApiKey.length,
        blandApiKeyPrefix: blandApiKey.substring(0, 10) + '...',
        nextAuthUrl: nextAuthUrl,
        isHttps: isHttps,
        webhookUrl: isHttps ? `${nextAuthUrl}/api/ai-calls/webhook` : 'Disabled (HTTP only)',
      },
      status: {
        canMakeCalls: !!blandApiKey,
        webhooksEnabled: isHttps,
      },
      recommendations: [] as Array<{ severity: string; message: string; action: string }>
    }

    // Add recommendations
    if (!blandApiKey) {
      diagnostics.recommendations.push({
        severity: 'ERROR',
        message: 'BLAND_AI_API_KEY is not configured. AI calls will fail.',
        action: 'Set BLAND_AI_API_KEY in your environment variables'
      })
    }

    if (!isHttps) {
      diagnostics.recommendations.push({
        severity: 'WARNING',
        message: 'NEXTAUTH_URL is not HTTPS. Webhooks are disabled.',
        action: 'Set NEXTAUTH_URL to your HTTPS production URL for webhook support'
      })
    }

    if (blandApiKey && blandApiKey.length < 20) {
      diagnostics.recommendations.push({
        severity: 'WARNING',
        message: 'BLAND_AI_API_KEY seems too short. It might be invalid.',
        action: 'Verify your Bland.ai API key is correct'
      })
    }

    return NextResponse.json({
      success: true,
      diagnostics
    })

  } catch (error) {
    console.error("AI Calls debug error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
