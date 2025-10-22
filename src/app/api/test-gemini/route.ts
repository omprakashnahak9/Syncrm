import { NextResponse } from "next/server"
import { analyzeCallSummary } from "@/lib/gemini"

export async function GET() {
  try {
    console.log('Testing Gemini API...');
    console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY);
    console.log('GEMINI_API_KEY length:', process.env.GEMINI_API_KEY?.length);
    
    const testSummary = "Customer called about social media services. They expressed interest in our packages and asked about pricing. The conversation was positive and they want to schedule a follow-up call next week.";
    
    const testTranscript = `AI: Hello, this is Sarah from Bytix Company. How can I help you today?
Human: Hi, I'm interested in your social media management services.
AI: Great! We offer comprehensive packages including content creation, scheduling, and analytics. What's your current situation?
Human: We're a small business looking to grow our online presence. What are your prices?
AI: Our packages start at $500/month. Would you like me to send you detailed information?
Human: Yes, please. Can we schedule a call next week to discuss this further?
AI: Absolutely! I'll send you an email with our packages and we can set up a call. Thank you!`;
    
    const result = await analyzeCallSummary(testSummary, testTranscript, {
      callId: 'test-123',
      duration: '3m 45s',
      status: 'completed',
      answeredBy: 'human',
      callSuccessful: true,
      phoneNumber: '+1234567890',
      task: 'Introduce social media services',
      leadInfo: {
        name: 'Test Customer',
        currentStatus: 'new'
      }
    });
    
    return NextResponse.json({
      success: true,
      message: 'Gemini API is working!',
      analysis: result
    });
  } catch (error) {
    console.error('Gemini test failed:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      details: error
    }, { status: 500 });
  }
}
