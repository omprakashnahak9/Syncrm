import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

export async function GET() {
  try {
    // Check if API key is configured
    const apiKey = process.env.GEMINI_API_KEY
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "GEMINI_API_KEY is not configured",
        hint: "Add GEMINI_API_KEY to your .env.local file"
      }, { status: 500 })
    }

    console.log('🔑 Gemini API Key configured:', apiKey.substring(0, 10) + '...')

    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey)
    
    // Try different model names in order of preference
    // Based on actual available models from the API
    const modelsToTry = [
      'models/gemini-2.5-flash',           // Stable, fast (recommended)
      'models/gemini-flash-latest',        // Always latest flash
      'models/gemini-2.5-pro',             // Stable, powerful
      'models/gemini-pro-latest',          // Always latest pro
      'models/gemini-2.0-flash',           // Fallback to 2.0
      'models/gemini-2.0-flash-001'        // Specific 2.0 version
    ]

    let workingModel = null
    let testResponse = null
    let lastError = null

    console.log('🤖 Testing Gemini AI models...')

    for (const modelName of modelsToTry) {
      try {
        console.log(`Trying model: ${modelName}...`)
        const model = genAI.getGenerativeModel({ model: modelName })
        const prompt = "Say 'Hello! Gemini AI is working correctly!' and nothing else."
        const result = await model.generateContent(prompt)
        const response = result.response
        const text = response.text()
        
        console.log(`✅ Success with model: ${modelName}`)
        workingModel = modelName
        testResponse = text
        break
      } catch (error) {
        console.log(`❌ Model ${modelName} failed:`, error instanceof Error ? error.message : String(error))
        lastError = error
        continue
      }
    }

    if (!workingModel) {
      throw new Error(`None of the models worked. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`)
    }

    return NextResponse.json({
      success: true,
      message: "Gemini AI is working correctly!",
      apiKeyConfigured: true,
      apiKeyPreview: apiKey.substring(0, 10) + '...',
      testResponse,
      model: workingModel,
      modelsAttempted: modelsToTry,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error("❌ Gemini AI test error:", error)
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      details: error instanceof Error ? error.stack : undefined,
      hint: "Check if your GEMINI_API_KEY is valid and has proper permissions"
    }, { status: 500 })
  }
}

// POST endpoint for custom test prompts
export async function POST(request: Request) {
  try {
    const { prompt } = await request.json()

    if (!prompt) {
      return NextResponse.json({
        success: false,
        error: "Prompt is required"
      }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "GEMINI_API_KEY is not configured"
      }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    
    // Try different models
    const modelsToTry = [
      'models/gemini-2.5-flash',
      'models/gemini-flash-latest',
      'models/gemini-2.5-pro',
      'models/gemini-2.0-flash'
    ]

    let workingModel = null
    let responseText = null

    console.log('🤖 Testing custom prompt:', prompt)

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName })
        const result = await model.generateContent(prompt)
        const response = result.response
        responseText = response.text()
        workingModel = modelName
        break
      } catch (error) {
        continue
      }
    }

    if (!workingModel) {
      throw new Error('No working model found')
    }

    console.log('✅ Response:', responseText)

    return NextResponse.json({
      success: true,
      prompt,
      response: responseText,
      model: workingModel,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error("❌ Custom prompt error:", error)
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
