# Quick Fix Guide - AI Calls Not Working in Deployment

## 🚨 Most Common Issue: Missing API Key

### Symptoms:
- ❌ Calls work locally but fail in production
- ❌ Error: "BLAND_AI_API_KEY is not configured"
- ❌ No calls appearing in Bland.ai dashboard

### Fix (5 minutes):

#### Vercel:
```bash
1. Go to: https://vercel.com/dashboard
2. Select your project
3. Settings → Environment Variables
4. Add: BLAND_AI_API_KEY = org_your_key_here
5. Click "Redeploy"
```

#### Netlify:
```bash
1. Go to: https://app.netlify.com
2. Select your site
3. Site settings → Environment variables
4. Add: BLAND_AI_API_KEY = org_your_key_here
5. Trigger deploy
```

---

## 🔍 Quick Diagnostic

### Step 1: Check Configuration
Visit: `https://your-domain.com/api/env-check`

**Good Response:**
```json
{
  "success": true,
  "envVars": {
    "BLAND_AI_API_KEY": true
  }
}
```

**Bad Response:**
```json
{
  "success": false,
  "envVars": {
    "BLAND_AI_API_KEY": false  ← Problem!
  }
}
```

### Step 2: Check AI Configuration
Visit: `https://your-domain.com/api/ai-calls/debug` (requires login)

**Good Response:**
```json
{
  "diagnostics": {
    "status": {
      "canMakeCalls": true,  ← Should be true
      "webhooksEnabled": true
    },
    "recommendations": []  ← Should be empty
  }
}
```

---

## 🔧 Common Fixes

### Fix 1: API Key Not Set
```bash
# Add to your deployment platform:
BLAND_AI_API_KEY=org_your_actual_key_here

# Then redeploy
```

### Fix 2: Wrong URL Format
```bash
# ❌ Wrong:
NEXTAUTH_URL=http://localhost:3000

# ✅ Correct:
NEXTAUTH_URL=https://your-domain.com
```

### Fix 3: Phone Number Format
```bash
# ❌ Wrong:
(123) 456-7890
123-456-7890

# ✅ Correct:
+11234567890
```

---

## ✅ Success Checklist

After deploying, verify:

- [ ] `/api/env-check` shows `BLAND_AI_API_KEY: true`
- [ ] `/api/ai-calls/debug` shows `canMakeCalls: true`
- [ ] `NEXTAUTH_URL` is HTTPS
- [ ] Create test lead with AI call
- [ ] See "AI call initiated successfully!" message
- [ ] Call appears in https://app.bland.ai

---

## 📞 Still Not Working?

### Check Server Logs:
Look for:
```
=== AI CALL INITIATION DEBUG ===
BLAND_AI_API_KEY configured: true  ← Should be true
```

### Check Bland.ai Dashboard:
1. Go to https://app.bland.ai
2. Check "Calls" section
3. Look for your call attempt
4. Check error messages if any

### Verify API Key:
1. Go to https://app.bland.ai/settings
2. Copy your API key
3. Ensure it starts with `org_`
4. Paste exactly (no spaces!)

---

## 🆘 Emergency Checklist

If nothing works, check these in order:

1. ✅ API key is set in deployment platform
2. ✅ API key is correct (copy from Bland.ai)
3. ✅ Redeployed after adding variables
4. ✅ No typos in variable name (case-sensitive!)
5. ✅ Phone number has country code (+1...)
6. ✅ Bland.ai account has credits
7. ✅ Server logs show detailed error

---

## 📚 Full Documentation

For detailed troubleshooting, see:
- `DEPLOYMENT_ISSUES_AND_FIXES.md` - Complete guide
- `FIXES_SUMMARY.md` - What was changed

---

## 💡 Pro Tips

1. **Always check `/api/env-check` first** - saves time
2. **Use `/api/ai-calls/debug`** - shows exact configuration
3. **Check server logs** - most detailed error info
4. **Test with a real phone number** - some numbers don't work
5. **Verify Bland.ai credits** - calls fail if no credits

---

## 🎯 Expected Behavior

### When Working Correctly:

1. Create lead with phone number
2. Check "Make AI call immediately"
3. Click "Create Lead"
4. See: ✅ "AI call initiated successfully!"
5. Call appears in Bland.ai dashboard
6. Call status updates in your app

### Server Logs Should Show:
```
=== AI CALL INITIATION DEBUG ===
User ID: cly...
Phone Number: +1234567890
BLAND_AI_API_KEY configured: true
Webhook URL: https://your-domain.com/api/ai-calls/webhook
================================
Initiating Bland.ai call to: +1234567890
API Key configured: true
Bland.ai call initiated successfully: { call_id: 'abc123...' }
```

---

**Need more help?** Check the full guide in `DEPLOYMENT_ISSUES_AND_FIXES.md`
