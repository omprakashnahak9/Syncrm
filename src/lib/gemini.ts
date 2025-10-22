// Google Gemini AI Client
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export interface CallAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative'
  leadQuality: 'hot' | 'warm' | 'cold'
  interestLevel: number // 1-10
  recommendedStatus: 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted'
  nextSteps: string[]
  keyInsights: string[]
  conversionProbability: number // 0-100
  urgency: 'high' | 'medium' | 'low'
}

export async function analyzeCallSummary(
  summary: string, 
  transcript?: string,
  callInfo?: {
    callId?: string;
    duration?: string;
    status?: string;
    answeredBy?: string;
    callSuccessful?: boolean;
    phoneNumber?: string;
    task?: string;
    leadInfo?: {
      name?: string;
      currentStatus?: string;
    } | null;
  }
): Promise<CallAnalysis> {
  try {
    // Check if API key is configured
    const apiKey = process.env.GEMINI_API_KEY;
    console.log('=== GEMINI API DEBUG ===');
    console.log('API Key exists:', !!apiKey);
    console.log('API Key length:', apiKey?.length || 0);
    console.log('API Key prefix:', apiKey?.substring(0, 10) || 'none');
    console.log('========================');
    
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      console.warn('GEMINI_API_KEY not configured in .env.local - using fallback analysis');
      throw new Error('GEMINI_API_KEY not configured in .env.local');
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash"
    })

    const prompt = `Analyze this sales/business call and provide detailed insights:

CALL DETAILS:
- Call ID: ${callInfo?.callId || 'N/A'}
- Duration: ${callInfo?.duration || 'N/A'}
- Call Status: ${callInfo?.status || 'N/A'}
- Answered By: ${callInfo?.answeredBy || 'N/A'}
- Call Successful: ${callInfo?.callSuccessful !== undefined ? (callInfo.callSuccessful ? 'Yes' : 'No') : 'Unknown'}
- Phone Number: ${callInfo?.phoneNumber || 'N/A'}

${callInfo?.leadInfo ? `LEAD INFORMATION:
- Lead Name: ${callInfo.leadInfo.name || 'N/A'}
- Current Status: ${callInfo.leadInfo.currentStatus || 'N/A'}
` : ''}

CALL PURPOSE/TASK:
${callInfo?.task || 'Not specified'}

CALL SUMMARY:
${summary}

${transcript ? `FULL CONVERSATION TRANSCRIPT:\n${transcript}` : 'No transcript available'}

Provide a JSON response with the following structure:
{
  "sentiment": "positive|neutral|negative",
  "leadQuality": "hot|warm|cold",
  "interestLevel": 1-10,
  "recommendedStatus": "new|contacted|qualified|unqualified|converted",
  "nextSteps": ["action 1", "action 2", "action 3"],
  "keyInsights": ["insight 1", "insight 2", "insight 3"],
  "conversionProbability": 0-100,
  "urgency": "high|medium|low"
}

Consider ALL available information:
- Call duration and whether it was completed successfully
- Who answered (human/voicemail/machine) and engagement level
- Customer's responses, questions, and objections
- Expressed interest, concerns, or hesitations
- Budget/authority/need/timeline (BANT) indicators
- Specific commitments or next steps mentioned
- Overall conversation tone and sentiment
- Whether the call purpose/task was achieved
- Lead's current status and how this call should affect it
- Quality of the conversation and information gathered

Provide actionable insights based on:
1. What was said (transcript)
2. How the call went (duration, completion, engagement)
3. What should happen next (recommended actions)

Return ONLY valid JSON, no additional text or markdown.`

    const result = await model.generateContent(prompt)
    const response = result.response
    const text = response.text()
    
    console.log('Gemini AI raw response:', text);
    
    // Extract JSON from response (handle markdown code blocks)
    let jsonText = text;
    const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
      jsonText = codeBlockMatch[1];
    } else {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonText = jsonMatch[0];
      }
    }
    
    const analysis: CallAnalysis = JSON.parse(jsonText)
    console.log('Gemini AI parsed analysis:', analysis);
    return analysis

  } catch (error) {
    console.error('=== GEMINI AI ERROR ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Full error:', error);
    console.error('=======================');
    console.log('Using fallback analysis values');
    
    // Return intelligent fallback based on available data
    const hasTranscript = transcript && transcript.length > 50;
    const hasLongTranscript = transcript && transcript.length > 200;
    const callDuration = callInfo?.duration || '';
    const isLongCall = callDuration.includes('minute') || callDuration.includes('min');
    
    // Try to determine interest level from transcript content
    let interestLevel = 3;
    let conversionProbability = 30;
    let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    let leadQuality: 'hot' | 'warm' | 'cold' = 'cold';
    
    if (hasTranscript && transcript) {
      const lowerTranscript = transcript.toLowerCase();
      
      // Positive indicators
      const positiveWords = ['interested', 'yes', 'sounds good', 'tell me more', 'when can', 'how much', 'pricing', 'demo', 'schedule'];
      const negativeWords = ['not interested', 'no thanks', 'busy', 'not now', 'maybe later', 'call back'];
      
      const positiveCount = positiveWords.filter(word => lowerTranscript.includes(word)).length;
      const negativeCount = negativeWords.filter(word => lowerTranscript.includes(word)).length;
      
      if (positiveCount > negativeCount) {
        sentiment = 'positive';
        interestLevel = hasLongTranscript ? 7 : 6;
        conversionProbability = hasLongTranscript ? 65 : 55;
        leadQuality = hasLongTranscript ? 'hot' : 'warm';
      } else if (negativeCount > positiveCount) {
        sentiment = 'negative';
        interestLevel = 2;
        conversionProbability = 15;
        leadQuality = 'cold';
      } else if (hasLongTranscript || isLongCall) {
        sentiment = 'neutral';
        interestLevel = 5;
        conversionProbability = 45;
        leadQuality = 'warm';
      }
    }
    
    return {
      sentiment,
      leadQuality,
      interestLevel,
      recommendedStatus: 'contacted',
      nextSteps: [
        'Follow up via email with additional information',
        'Schedule a longer call to discuss in detail',
        'Send relevant case studies or product information'
      ],
      keyInsights: [
        'AI analysis unavailable - using basic heuristics',
        hasTranscript ? 'Conversation recorded and stored' : 'Limited conversation data available',
        isLongCall ? 'Call duration suggests engagement' : 'Brief call - may need follow-up',
        'Configure GEMINI_API_KEY for detailed AI analysis'
      ],
      conversionProbability,
      urgency: 'medium'
    }
  }
}

export default genAI
