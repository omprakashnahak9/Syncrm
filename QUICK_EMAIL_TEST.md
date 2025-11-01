# ⚡ Quick Email Test (5 Minutes)

## Step-by-Step Test

### 1️⃣ Create Test Lead (1 min)
```
Dashboard → Leads → New Lead

Name: Test User
Email: YOUR-EMAIL@gmail.com  ← Use your real email!
Phone: +1234567890
Company: Test Co
```

### 2️⃣ Make AI Call (2 min)
```
Click on Test Lead → Make AI Call → Initiate Call
Wait for call to complete...
```

### 3️⃣ Check Console (30 sec)
```
Press F12 → Console Tab

Look for:
✅ Call updated: [id] - Status: completed
✅ Auto-sent follow-up email to: YOUR-EMAIL@gmail.com
```

### 4️⃣ Check UI (30 sec)
```
Open Call Details

Look for:
✅ "Email Sent" badge
✅ Timestamp showing when sent
```

### 5️⃣ Check Your Email (1 min)
```
Open your email inbox

Look for:
📧 Subject: "Great speaking with you, Test User!"
📧 From: Your SMTP sender email
📧 Content: Personalized summary of the call
```

---

## What You Should See

### ✅ In Console
```
✅ Call updated: abc123 - Status: completed
🤖 Generating personalized email with Gemini AI...
✅ Email generated: { subject: '...' }
Email sent successfully: <message-id>
✅ Auto-sent follow-up email to: test@example.com
```

### ✅ In UI
- Green "Email Sent" badge
- Timestamp: "Email sent on [date/time]"
- No "Send Follow-up Email" button (or it says "Resend")

### ✅ In Email
- Professional email with your name
- Summary of the call
- Next steps (if any)
- Company branding

---

## If It Doesn't Work

### Check These First:

1. **SMTP Settings** in `.env.local`:
   ```env
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password  ← Not regular password!
   ```

2. **Gmail App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Generate new app password
   - Use that in `.env.local`

3. **Call Has Summary**:
   - Open call details
   - Check if "Summary" section exists
   - If no summary, email won't send

4. **Lead Has Email**:
   - Check lead profile
   - Verify email is saved

---

## Quick Database Check

```sql
-- Check last call
SELECT 
  phoneNumber,
  status,
  emailSent,
  emailSentAt,
  summary IS NOT NULL as has_summary
FROM "AICall"
ORDER BY createdAt DESC
LIMIT 1;
```

Expected:
- `status`: completed
- `emailSent`: true
- `emailSentAt`: [recent timestamp]
- `has_summary`: true

---

## Still Not Working?

### Try Manual Send:
1. Open call details
2. Click "Send Follow-up Email" button
3. Check console for errors

### Check Logs:
```bash
# In your terminal running npm run dev
# Look for error messages
```

### Test SMTP:
```bash
curl http://localhost:3000/api/test-email
```

---

## Success Criteria

✅ Console shows "Auto-sent follow-up email"  
✅ UI shows "Email Sent" badge  
✅ Email received in inbox  
✅ Database shows `emailSent = true`  

**All 4 = Working perfectly!** 🎉

---

**Need Help?** Check `TESTING_AUTO_EMAIL.md` for detailed troubleshooting.
