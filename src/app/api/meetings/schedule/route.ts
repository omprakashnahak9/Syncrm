import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { createGoogleMeetEvent } from '@/lib/google-calendar';
import { sendFollowUpEmail } from '@/lib/email';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      callId,
      leadName,
      leadEmail,
      leadPhone,
      scheduledAt,
      duration = 30,
      purpose,
      timezone = 'America/New_York',
      sendEmail = true,
    } = body;

    // Validate required fields
    if (!leadName || !leadEmail || !scheduledAt) {
      return NextResponse.json(
        { error: 'Missing required fields: leadName, leadEmail, scheduledAt' },
        { status: 400 }
      );
    }

    const startTime = new Date(scheduledAt);
    const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

    // Create Google Calendar event with Meet link
    const { eventId, meetLink, htmlLink } = await createGoogleMeetEvent({
      summary: `Meeting with ${leadName}`,
      description: purpose || `Scheduled meeting with ${leadName}`,
      startTime,
      endTime,
      attendeeEmails: [leadEmail, session.user.email!],
      leadName,
      timezone,
    });

    // Save meeting to database
    const meeting = await prisma.meeting.create({
      data: {
        callId: callId || null,
        userId: session.user.id,
        leadName,
        leadEmail,
        leadPhone: leadPhone || null,
        scheduledAt: startTime,
        duration,
        purpose: purpose || null,
        googleEventId: eventId,
        googleMeetLink: meetLink,
        calendarInviteSent: true,
        status: 'SCHEDULED',
      },
    });

    // Send confirmation email with meeting details
    if (sendEmail) {
      try {
        // Get call details if callId is provided
        let callSummary = '';
        let callNextSteps = '';
        
        if (callId) {
          const call = await prisma.aICall.findUnique({
            where: { id: callId },
          });
          
          if (call) {
            callSummary = call.summary || 'We had a great conversation about your needs.';
            callNextSteps = call.nextSteps || '';
          }
        }

        await sendFollowUpEmail({
          to: leadEmail,
          clientName: leadName,
          summary: callSummary || `Thank you for your interest! We're excited to meet with you.`,
          nextSteps: callNextSteps,
          callDate: new Date().toLocaleDateString(),
          companyName: process.env.COMPANY_NAME || 'Bytix',
          meeting: {
            scheduledAt: startTime,
            meetLink,
            duration,
            purpose,
          },
        });

        console.log('✅ Meeting confirmation email sent to:', leadEmail);
      } catch (emailError) {
        console.error('Error sending meeting confirmation email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      success: true,
      meeting: {
        id: meeting.id,
        scheduledAt: meeting.scheduledAt,
        meetLink: meeting.googleMeetLink,
        eventId: meeting.googleEventId,
        calendarLink: htmlLink,
      },
    });
  } catch (error) {
    console.error('Error scheduling meeting:', error);
    return NextResponse.json(
      {
        error: 'Failed to schedule meeting',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
