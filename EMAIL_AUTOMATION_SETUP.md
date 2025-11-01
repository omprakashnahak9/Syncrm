# Email Automation Setup Guide

## Overview
Automated email service that sends follow-up emails to clients after AI calls, based on conversation summary and next steps.

## Features
- ✅ Automatic follow-up emails with conversation summary
- ✅ Professional HTML email templates
- ✅ Next steps formatted as bullet points
- ✅ Email tracking (sent status and timestamp)
- ✅ Resend capability
- ✅ Gmail SMTP integration using Nodemailer

## Setup Instructions

### 1. Database Migration
Add email tracking fields to the AICall table:

**Option A: Using the HTML Tool**
1. Start your dev server: `npm run dev`
2. Open: http://localhost:3000/add-email-tracking.html
3. Click "Add Email Tracking Fields"

**Option B: Manual SQL (Supabase Dashboard)**
```sql
ALTER TABLE "AICall" 
ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");
```

### 2. Email Configuration
The `.env.local` file already has Gmail SMTP configured:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=servenow.operations@gmail.com
SMTP_PASSWORD=iunjflytogndazij
```

### 3. Test Email Configuration

**Test SMTP Connection:**
```bash
curl http://localhost:3000/api/test-email
```

**Send Test Email:**
```bash
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"to":"your-email@example.com"}'
```

## How It Works

### Automatic Email Trigger
When a call is completed and analyzed:
1. AI generates summary and next steps
2. System checks if next steps mention "email" or "send"
3. If contact has email address, "Send Follow-up Email" button appears
4. Click button to send professional follow-up email

### Email Content
The email includes:
- **Personalized greeting** with client name
- **Conversation summary** from AI analysis
- **Next steps** formatted as bullet points
- **Professional branding** with company name
- **Call-to-action** button to reply
- **Timestamp** of when email was sent

### Email Template Features
- Responsive HTML design
- Professional gradient header
- Highlighted summary section
- Clear next steps list
- Mobile-friendly layout
- Plain text fallback

## Usage

### From Call Details Dialog
1. Open any completed call with summary and next steps
2. Look for "Send Follow-up Email" button in Next Steps section
3. Click to send email to the contact
4. Email status shows "Email Sent" badge with timestamp
5. Can resend if needed

### API Endpoint
```typescript
POST /api/ai-calls/[id]/send-email

Response:
{
  "success": true,
  "message": "Follow-up email sent successfully",
  "messageId": "...",
  "sentTo": "client@example.com"
}
```

## Email Service Functions

### `sendFollowUpEmail()`
```typescript
await sendFollowUpEmail({
  to: 'client@example.com',
  clientName: 'John Doe',
  summary: 'Call summary text...',
  nextSteps: '• Step 1\n• Step 2\n• Step 3',
  callDate: 'Monday, January 15, 2024',
  companyName: 'Bytix'
});
```

### `testEmailConfig()`
```typescript
const result = await testEmailConfig();
// Returns: { success: true, message: 'Email configuration is valid' }
```

## Troubleshooting

### Email Not Sending
1. Check SMTP credentials in `.env.local`
2. Verify Gmail App Password is correct
3. Test connection: `curl http://localhost:3000/api/test-email`
4. Check server logs for errors

### Gmail App Password
If using Gmail, you need an App Password:
1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Generate App Password for "Mail"
4. Use that password in `SMTP_PASSWORD`

### Email Not Appearing
- Check spam/junk folder
- Verify recipient email address
- Check email tracking status in call details
- Review server logs for delivery errors

## Database Schema

### AICall Table (New Fields)
```sql
emailSent     BOOLEAN      DEFAULT FALSE
emailSentAt   TIMESTAMP(3) NULL
```

### Index
```sql
CREATE INDEX "AICall_emailSent_idx" ON "AICall"("emailSent");
```

## Files Created

### Core Files
- `src/lib/email.ts` - Email service with Nodemailer
- `src/app/api/ai-calls/[id]/send-email/route.ts` - Send email API
- `src/app/api/test-email/route.ts` - Test email configuration

### Migration Files
- `prisma/migrations/add_email_tracking_to_aicall.sql` - SQL migration
- `public/add-email-tracking.html` - Browser-based migration tool

### Updated Files
- `src/components/ai-calls/call-details-dialog.tsx` - Added email button
- `.env.local` - Added SMTP configuration

## Next Steps

1. ✅ Run database migration
2. ✅ Test email configuration
3. ✅ Send test email
4. ✅ Complete a call with AI analysis
5. ✅ Send follow-up email to client
6. 🎯 Monitor email delivery and responses

## Production Considerations

### For Production Deployment:
1. Use environment variables for SMTP credentials
2. Consider using a dedicated email service (SendGrid, AWS SES)
3. Implement email queue for better reliability
4. Add email delivery tracking
5. Set up bounce handling
6. Monitor email sending limits
7. Add unsubscribe functionality if needed

### Email Service Alternatives:
- **SendGrid** - Better deliverability, analytics
- **AWS SES** - Cost-effective, scalable
- **Mailgun** - Developer-friendly API
- **Postmark** - Transactional email specialist

## Support

For issues or questions:
1. Check server logs: `npm run dev`
2. Test email config: `/api/test-email`
3. Verify database migration completed
4. Check SMTP credentials are correct
