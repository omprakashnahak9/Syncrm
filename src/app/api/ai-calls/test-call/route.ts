import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { blandAI } from "@/lib/bland-ai"

// Test endpoint to diagnose Bland.ai call issues
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { phoneNumber } = body

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "Phone number required" },
        { status: 400 }
      )
    }

    console.log('=== BLAND.AI TEST CALL ===')
    console.log('Phone Number:', phoneNumber)
    console.log('API Key configured:', !!process.env.BLAND_AI_API_KEY)
    console.log('API Key length:', process.env.BLAND_AI_API_KEY?.length || 0)
    console.log('==========================')

    // Simple test call
    const testCallRequest = {
      phone_number: phoneNumber,
      task: "This is a test call from your CRM system. Please say 'test successful' to confirm you can hear this message.",
      voice: 'maya',
      language: 'en',
      model: 'base', // Use base model for testing
      max_duration: 60, // 1 minute
      answered_by_enabled: true,
      wait_for_greeting: true,
      record: true,
    }

    console.log('Sending test call request to Bland.ai...')
    console.log('Request:', JSON.stringify(testCallRequest, null, 2))

    const response = await blandAI.initiateCall(testCallRequest)

    console.log('Bland.ai response:', JSON.stringify(response, null, 2))

    return NextResponse.json({
      success: true,
      message: "Test call initiated successfully",
      blandResponse: response,
      diagnostics: {
        phoneNumber,
        apiKeyConfigured: !!process.env.BLAND_AI_API_KEY,
        apiKeyLength: process.env.BLAND_AI_API_KEY?.length || 0,
        callId: response.call_id,
      }
    })

  } catch (error) {
    console.error('=== TEST CALL ERROR ===')
    console.error('Error:', error)
    console.error('======================')

    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      details: {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        apiKeyConfigured: !!process.env.BLAND_AI_API_KEY,
      }
    }, { status: 500 })
  }
}
