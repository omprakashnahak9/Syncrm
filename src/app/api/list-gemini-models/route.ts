import { NextResponse } from "next/server"

export async function GET() {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "GEMINI_API_KEY is not configured"
      }, { status: 500 })
    }

    // Call the Gemini API to list available models
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models?key=' + apiKey
    )

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({
        success: false,
        error: `API Error: ${response.status} ${response.statusText}`,
        details: errorData
      }, { status: response.status })
    }

    const data = await response.json()

    // Extract model names that support generateContent
    const models = data.models || []
    const generateContentModels = models
      .filter((model: any) => 
        model.supportedGenerationMethods?.includes('generateContent')
      )
      .map((model: any) => ({
        name: model.name,
        displayName: model.displayName,
        description: model.description,
        supportedMethods: model.supportedGenerationMethods
      }))

    return NextResponse.json({
      success: true,
      totalModels: models.length,
      generateContentModels: generateContentModels.length,
      models: generateContentModels,
      allModels: models.map((m: any) => m.name)
    })

  } catch (error) {
    console.error("List models error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
