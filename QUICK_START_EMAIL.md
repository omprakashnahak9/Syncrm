# 🚀 Quick Start: Email Automation

## What You're Seeing

The error "Could not find the function public.exec_sql(sql) in the schema cache" means the browser tool can't run SQL directly. This is normal and expected.

## ✅ Simple 3-Step Fix

### Step 1: Go to Supabase
Open this link: https://supabase.com/dashboard/project/jdzppxorrzutobcflobt/sql/new

### Step 2: Paste This SQL
```sql
ALTER TABLE "AICall" 
ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");
```

### Step 3: Click "Run"
That's it! The fields are now added.

## ✓ Verify It Worked

1. Go to: http://localhost:3000/add-email-tracking.html
2. Click "Check if Fields Exist"
3. Should show green "✓ Fields Exist"

## 🎉 Now You Can Use Email Feature!

1. Open any completed call in your dashboard
2. Look for "Send Follow-up Email" button
3. Click to send professional follow-up email
4. Email includes:
   - Conversation summary
   - Next steps
   - Professional template
   - Your branding

## 📧 What the Email Looks Like

**Subject:** Follow-up: Next Steps from Our Conversation

**Content:**
- Personalized greeting
- Summary of your conversation
- Next steps as bullet points
- Professional design
- Reply button

## Need Help?

**Check if fields exist:**
```bash
curl http://localhost:3000/api/add-email-fields
```

**Test email sending:**
```bash
curl http://localhost:3000/api/test-email
```

**Send test email:**
```bash
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"to":"your-email@example.com"}'
```

## Common Issues

### "Button not showing"
- Call must have summary and next steps
- Contact must have email address
- Refresh the page

### "Email not sending"
- Check SMTP config in `.env.local`
- Test: `curl http://localhost:3000/api/test-email`
- Check server console for errors

### "Email in spam"
- Normal for first few emails
- Mark as "Not Spam"
- Consider SendGrid for production

## That's It!

You're done. The email automation is ready to use. Just run that SQL in Supabase and you're good to go! 🎉
