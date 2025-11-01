import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { sendFollowUpEmail } from '@/lib/email';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: callId } = await params;

    // Fetch call details
    const { data: call, error: callError } = await supabaseAdmin
      .from('AICall')
      .select(`
        *,
        Lead:leadId (name, email, company),
        Customer:customerId (name, email, company)
      `)
      .eq('id', callId)
      .single();

    if (callError || !call) {
      return NextResponse.json(
        { success: false, error: 'Call not found' },
        { status: 404 }
      );
    }

    // Check if call has required data
    if (!call.summary) {
      return NextResponse.json(
        { success: false, error: 'Call must have summary to send email' },
        { status: 400 }
      );
    }

    // Get contact info
    const contact = call.Lead || call.Customer;
    if (!contact || !contact.email) {
      return NextResponse.json(
        { success: false, error: 'No email address found for this contact' },
        { status: 400 }
      );
    }



    // Send email with AI-generated personalized content
    const emailResult = await sendFollowUpEmail({
      to: contact.email,
      clientName: contact.name,
      summary: call.summary,
      nextSteps: call.nextSteps,
      callDate: new Date(call.createdAt).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      companyName: contact.company || 'Bytix',
      transcript: call.transcript || [],
    });

    // Update call record to mark email as sent
    const { error: updateError } = await supabaseAdmin
      .from('AICall')
      .update({ 
        emailSent: true,
        emailSentAt: new Date().toISOString()
      })
      .eq('id', callId);

    if (updateError) {
      console.error('Error updating call record:', updateError);
    }

    return NextResponse.json({
      success: true,
      message: 'Follow-up email sent successfully',
      messageId: emailResult.messageId,
      sentTo: contact.email,
    });

  } catch (error) {
    console.error('Error sending follow-up email:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to send email' 
      },
      { status: 500 }
    );
  }
}
