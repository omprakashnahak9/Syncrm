import { NextResponse } from 'next/server';
import { testEmailConfig, sendFollowUpEmail } from '@/lib/email';

export async function GET() {
  try {
    const result = await testEmailConfig();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { to } = await request.json();

    if (!to) {
      return NextResponse.json(
        { success: false, error: 'Email address is required' },
        { status: 400 }
      );
    }

    const result = await sendFollowUpEmail({
      to,
      clientName: 'Test User',
      summary: 'This is a test email to verify the email configuration is working correctly.',
      nextSteps: '• Verify email delivery\n• Check email formatting\n• Confirm all links work',
      callDate: new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      companyName: 'Bytix',
    });

    return NextResponse.json({
      success: true,
      message: 'Test email sent successfully',
      messageId: result.messageId,
    });
  } catch (error) {
    console.error('Error sending test email:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to send test email' 
      },
      { status: 500 }
    );
  }
}
