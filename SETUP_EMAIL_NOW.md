# Quick Email Setup - Do This Now! 🚀

## Step 1: Add Database Fields (Required)

### ⚠️ IMPORTANT: You MUST run this SQL in Supabase Dashboard

The browser tool can't execute SQL directly. Follow these steps:

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select your project: `jdzppxorrzutobcflobt`

2. **Open SQL Editor**
   - Click "SQL Editor" in left sidebar
   - Click "New Query"

3. **Copy and Run This SQL:**
```sql
ALTER TABLE "AICall" 
ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");
```

4. **Click "Run"** (or press Ctrl+Enter)

5. **Verify it worked:**
   - Start dev server: `npm run dev`
   - Open: http://localhost:3000/add-email-tracking.html
   - Click "Check if Fields Exist"
   - Should show "✓ Fields Exist"

## Step 2: Test Email Configuration
```bash
# Test SMTP connection
curl http://localhost:3000/api/test-email

# Send test email (replace with your email)
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d "{\"to\":\"your-email@example.com\"}"
```

## Step 3: Try It Out! 🎉

1. Make a test call or use an existing completed call
2. Open the call details
3. Look for "Send Follow-up Email" button in Next Steps section
4. Click to send!

## What You'll See

### In Call Details:
- **"Send Follow-up Email"** button appears when:
  - Call has summary and next steps
  - Contact has email address
  
- **"Email Sent"** badge shows after sending
- **Timestamp** shows when email was sent
- **"Resend Email"** button to send again if needed

### Email Content:
- Professional HTML template
- Personalized with client name
- Conversation summary
- Next steps as bullet points
- Company branding
- Reply button

## Current Configuration
Your `.env.local` is already configured with Gmail SMTP:
- Host: smtp.gmail.com
- User: servenow.operations@gmail.com
- App Password: ✅ Configured

## Troubleshooting

### "Email not sending"
1. Check if database migration completed
2. Test SMTP: `curl http://localhost:3000/api/test-email`
3. Check server console for errors

### "Button not showing"
- Call must have summary and next steps
- Contact must have email address
- Call must be completed

### "Email in spam"
- Normal for first few emails
- Ask recipient to mark as "Not Spam"
- Consider using SendGrid/AWS SES for production

## Files Added
✅ `src/lib/email.ts` - Email service
✅ `src/app/api/ai-calls/[id]/send-email/route.ts` - Send email API
✅ `src/app/api/test-email/route.ts` - Test endpoint
✅ `src/components/ai-calls/call-details-dialog.tsx` - Updated with button
✅ `.env.local` - SMTP config added

## Next Steps After Setup
1. Complete database migration (Step 1 above)
2. Test email sending (Step 2 above)
3. Try sending a follow-up email (Step 3 above)
4. Check your inbox for the email
5. Celebrate! 🎉

## Need Help?
- Check `EMAIL_AUTOMATION_SETUP.md` for detailed docs
- Test endpoint: http://localhost:3000/api/test-email
- Check server logs: `npm run dev` console
