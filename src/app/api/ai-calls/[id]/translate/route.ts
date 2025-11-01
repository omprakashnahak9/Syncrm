import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

// Supported languages
const SUPPORTED_LANGUAGES = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pt: 'Portuguese',
  ru: 'Russian',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese (Simplified)',
  ar: 'Arabic',
  hi: 'Hindi',
  bn: 'Bengali',
  pa: 'Punjabi',
  te: 'Telugu',
  mr: 'Marathi',
  ta: 'Tamil',
  gu: 'Gujarati',
  kn: 'Kannada',
  ml: 'Malayalam',
  or: 'Odia',
  ur: 'Urdu'
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { language } = body

    if (!language || !SUPPORTED_LANGUAGES[language as keyof typeof SUPPORTED_LANGUAGES]) {
      return NextResponse.json(
        { 
          error: "Invalid language code",
          supportedLanguages: SUPPORTED_LANGUAGES
        },
        { status: 400 }
      )
    }

    // Get the call details
    const { data: call, error: callError } = await supabaseAdmin
      .from('AICall')
      .select('*')
      .eq('id', id)
      .eq('userId', session.user.id)
      .single()

    if (callError || !call) {
      return NextResponse.json(
        { error: "Call not found" },
        { status: 404 }
      )
    }

    if (!call.summary) {
      return NextResponse.json(
        { error: "No summary available to translate" },
        { status: 400 }
      )
    }

    // Get transcript for more context
    const { data: transcripts } = await supabaseAdmin
      .from('CallTranscript')
      .select('*')
      .eq('callId', id)
      .order('sequenceNumber', { ascending: true })

    const transcriptText = transcripts
      ?.map(t => `${t.speaker === 'ai' ? 'AI' : 'Human'}: ${t.text}`)
      .join('\n') || ''

    // Use Gemini to translate
    const model = genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' })

    const targetLanguage = SUPPORTED_LANGUAGES[language as keyof typeof SUPPORTED_LANGUAGES]
    
    const prompt = `You are a professional translator. Translate the following call summary and analysis into ${targetLanguage}.

IMPORTANT INSTRUCTIONS:
1. Maintain the professional tone and meaning
2. Keep technical terms accurate
3. Preserve the structure and formatting
4. Make it natural and fluent in ${targetLanguage}
5. If there are any action items or next steps, translate them clearly

ORIGINAL SUMMARY:
${call.summary}

${call.nextSteps ? `\nNEXT STEPS:\n${call.nextSteps}` : ''}

${transcriptText ? `\nFULL CONVERSATION CONTEXT:\n${transcriptText}` : ''}

Return ONLY a JSON object with this exact format:
{
  "summary": "Translated summary in ${targetLanguage}",
  "nextSteps": "Translated next steps in ${targetLanguage} (or null if none)",
  "language": "${language}",
  "languageName": "${targetLanguage}"
}

Do not include any markdown, code blocks, or additional text. Just the JSON object.`

    const result = await model.generateContent(prompt)
    const response = result.response.text()

    // Parse the JSON response
    let translation
    try {
      const jsonText = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      translation = JSON.parse(jsonText)
    } catch (parseError) {
      console.error('Failed to parse translation:', response)
      return NextResponse.json(
        { error: "Failed to parse translation", details: response },
        { status: 500 }
      )
    }

    console.log(`✅ Summary translated to ${targetLanguage}`)

    return NextResponse.json({
      success: true,
      translation: {
        ...translation,
        originalSummary: call.summary,
        originalNextSteps: call.nextSteps,
        callId: id
      }
    })

  } catch (error) {
    console.error("Translation error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// GET endpoint to list supported languages
export async function GET() {
  return NextResponse.json({
    supportedLanguages: SUPPORTED_LANGUAGES,
    count: Object.keys(SUPPORTED_LANGUAGES).length
  })
}
