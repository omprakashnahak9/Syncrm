# 🧪 Testing Automatic Follow-up Email

## Quick Test Guide

### Method 1: Live Test (Recommended)

#### Step 1: Prepare Test Lead
1. Go to **Dashboard → Leads**
2. Click **"New Lead"**
3. Create a test lead with **YOUR email address**:
   ```
   Name: Test User
   Email: your-email@gmail.com  ← Use your real email
   Phone: +1234567890
   Company: Test Company
   ```

#### Step 2: Make AI Call
1. Click on the test lead
2. Click **"Make AI Call"**
3. Select a call template or use custom task
4. Click **"Initiate Call"**
5. Wait for call to complete (usually 1-2 minutes)

#### Step 3: Check for Automatic Email
1. **Watch the Console** (F12 → Console tab):
   ```
   Look for: "✅ Auto-sent follow-up email to: your-email@gmail.com"
   ```

2. **Check Call Details**:
   - Open the completed call
   - Look for **"Email Sent"** badge
   - Check timestamp

3. **Check Your Email Inbox**:
   - Look for email from your SMTP sender
   - Subject: "Great speaking with you, Test User!"
   - Should arrive within 1-2 minutes

#### Step 4: Verify in Database
```sql
-- Check if email was marked as sent
SELECT 
  id,
  phoneNumber,
  status,
  emailSent,
  emailSentAt,
  summary
FROM "AICall"
WHERE phoneNumber = '+1234567890'
ORDER BY createdAt DESC
LIMIT 1;
```

---

## Method 2: Check Existing Completed Calls

If you already have completed calls:

### Step 1: Find a Completed Call
1. Go to **Dashboard → AI Calls**
2. Find a call with status **"completed"**
3. Click to open call details

### Step 2: Check Email Status
Look for one of these:
- ✅ **"Email Sent" badge** with timestamp → Email was sent
- 📧 **"Send Follow-up Email" button** → Email not sent yet

### Step 3: Trigger Manual Refresh
If email wasn't sent automatically:
1. Click the **"Refresh"** button in call details
2. This will re-fetch call data and trigger auto-email
3. Watch console for: `✅ Auto-sent follow-up email`

---

## Method 3: Check Server Logs

### During Development (npm run dev)

Watch your terminal for these messages:

```bash
# When call is fetched and email conditions are met:
✅ Call updated: [call-id] - Status: completed

# When email is being sent:
🤖 Generating personalized email with Gemini AI...
✅ Email generated: { subject: '...' }

# When email is sent successfully:
Email sent successfully: [message-id]
✅ Auto-sent follow-up email to: user@example.com

# If email fails:
❌ Error auto-sending email: [error message]
```

### Check for Errors

If you see errors, check:
1. **SMTP Configuration**: Verify `.env.local` settings
2. **Gemini API Key**: Ensure it's valid
3. **Contact Email**: Verify lead/customer has email

---

## Method 4: Database Verification

### Check Email Status for All Calls

```sql
-- See all completed calls and their email status
SELECT 
  id,
  phoneNumber,
  status,
  emailSent,
  emailSentAt,
  summary IS NOT NULL as has_summary,
  "leadId" IS NOT NULL OR "customerId" IS NOT NULL as has_contact,
  createdAt
FROM "AICall"
WHERE status = 'completed'
ORDER BY createdAt DESC
LIMIT 10;
```

### Check Email Success Rate

```sql
-- Calculate how many emails were sent
SELECT 
  COUNT(*) as total_completed_calls,
  SUM(CASE WHEN "emailSent" = true THEN 1 ELSE 0 END) as emails_sent,
  SUM(CASE WHEN "emailSent" = false THEN 1 ELSE 0 END) as emails_not_sent,
  ROUND(
    (SUM(CASE WHEN "emailSent" = true THEN 1 ELSE 0 END)::numeric / 
     COUNT(*)::numeric) * 100, 
    2
  ) as success_rate_percent
FROM "AICall"
WHERE status = 'completed'
  AND summary IS NOT NULL;
```

### Find Calls That Should Have Email But Don't

```sql
-- Find completed calls that should have received email but didn't
SELECT 
  a.id,
  a.phoneNumber,
  a.status,
  a.emailSent,
  a.summary IS NOT NULL as has_summary,
  COALESCE(l.email, c.email) as contact_email,
  a.createdAt
FROM "AICall" a
LEFT JOIN "Lead" l ON a."leadId" = l.id
LEFT JOIN "Customer" c ON a."customerId" = c.id
WHERE a.status = 'completed'
  AND a.summary IS NOT NULL
  AND a.emailSent = false
  AND (l.email IS NOT NULL OR c.email IS NOT NULL)
ORDER BY a.createdAt DESC;
```

---

## Method 5: Test Email Configuration

Before testing auto-emails, verify your email setup works:

### Test SMTP Connection

```bash
# In your terminal
curl http://localhost:3000/api/test-email
```

Expected response:
```json
{
  "success": true,
  "message": "Test email sent successfully"
}
```

### Check Email Settings

Verify your `.env.local` has:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password  ← Must be App Password, not regular password
```

**Important for Gmail:**
- Use **App Password**, not your regular Gmail password
- Generate at: https://myaccount.google.com/apppasswords
- Enable 2-Factor Authentication first

---

## Troubleshooting

### ❌ Email Not Sent

**Check 1: Call Status**
```sql
SELECT status FROM "AICall" WHERE id = 'your-call-id';
```
Must be: `completed`

**Check 2: Has Summary**
```sql
SELECT summary FROM "AICall" WHERE id = 'your-call-id';
```
Must have text (not NULL)

**Check 3: Has Contact Email**
```sql
SELECT 
  l.email as lead_email,
  c.email as customer_email
FROM "AICall" a
LEFT JOIN "Lead" l ON a."leadId" = l.id
LEFT JOIN "Customer" c ON a."customerId" = c.id
WHERE a.id = 'your-call-id';
```
Must have at least one email

**Check 4: Not Already Sent**
```sql
SELECT "emailSent", "emailSentAt" FROM "AICall" WHERE id = 'your-call-id';
```
Must be: `emailSent = false`

### ❌ SMTP Errors

**Error: "Invalid login"**
- Use App Password for Gmail
- Check username/password are correct

**Error: "Connection timeout"**
- Check SMTP_HOST and SMTP_PORT
- Verify firewall isn't blocking port 587

**Error: "Self-signed certificate"**
- Set `SMTP_SECURE=false` for port 587
- Use `SMTP_SECURE=true` only for port 465

### ❌ Gemini AI Errors

**Error: "API key not valid"**
```bash
# Check if key is set
echo $GEMINI_API_KEY  # Linux/Mac
echo %GEMINI_API_KEY%  # Windows
```

**Error: "Failed to generate email"**
- Check Gemini API quota
- Verify API key has permissions
- Check network connectivity

---

## Expected Behavior

### ✅ Successful Auto-Email Flow

1. **Call Completes** (status = 'completed')
2. **User Opens Call Details** or **Auto-refresh triggers**
3. **System Checks Conditions**:
   - ✅ Status is completed
   - ✅ Has summary
   - ✅ Email not sent yet
   - ✅ Contact has email
4. **Gemini Generates Email** (2-5 seconds)
5. **Email Sent via SMTP** (1-2 seconds)
6. **Database Updated**:
   - `emailSent = true`
   - `emailSentAt = [timestamp]`
7. **UI Updates**: Shows "Email Sent" badge
8. **Email Arrives** in recipient's inbox (1-5 minutes)

### Console Output (Success)

```
✅ Call updated: abc123 - Status: completed
🤖 Generating personalized email with Gemini AI...
✅ Email generated: { subject: 'Great speaking with you, John!' }
Email sent successfully: <message-id@smtp.gmail.com>
✅ Auto-sent follow-up email to: john@example.com
```

---

## Quick Checklist

Before testing, ensure:

- [ ] SMTP credentials configured in `.env.local`
- [ ] Gmail App Password generated (if using Gmail)
- [ ] Gemini API key configured
- [ ] Test lead created with your email
- [ ] Development server running (`npm run dev`)
- [ ] Browser console open (F12)
- [ ] Terminal visible to see logs

---

## Real-World Test Scenario

### Complete End-to-End Test

1. **Setup** (5 minutes)
   - Create test lead with your email
   - Verify SMTP settings
   - Start dev server

2. **Make Call** (2 minutes)
   - Initiate AI call to test lead
   - Wait for call to complete

3. **Verify Auto-Email** (2 minutes)
   - Check console logs
   - Check call details UI
   - Check your email inbox

4. **Confirm Database** (1 minute)
   - Run SQL query to verify `emailSent = true`
   - Check `emailSentAt` timestamp

**Total Time**: ~10 minutes

---

## Support

If automatic emails aren't working:

1. **Check this guide** - Follow troubleshooting steps
2. **Review logs** - Look for error messages
3. **Test manually** - Use "Send Follow-up Email" button
4. **Verify config** - Double-check `.env.local`
5. **Check database** - Verify call has required data

---

**Last Updated**: November 1, 2025
**Feature Status**: ✅ Active
