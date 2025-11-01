# AI Call Initiation - Deployment Issues & Fixes

## Problem Diagnosis

The AI call initiation works locally but fails in deployment. Here are the likely causes and fixes:

---

## Root Causes

### 1. **Environment Variables Not Set in Deployment** ⚠️
**Problem:** `BLAND_AI_API_KEY` is not configured in your deployment environment.

**Symptoms:**
- Calls work locally but fail in production
- Error: "BLAND_AI_API_KEY is not configured"
- Silent failures with no error messages

**Solution:** Set environment variables in your deployment platform.

### 2. **NEXTAUTH_URL Not HTTPS** ⚠️
**Problem:** Webhooks require HTTPS, but your deployment URL might be HTTP.

**Symptoms:**
- Calls initiate but status updates don't work
- No webhook callbacks received
- Call status stuck at "queued"

**Solution:** Ensure `NEXTAUTH_URL` is set to your HTTPS production URL.

### 3. **API Key Format Issues** ⚠️
**Problem:** Bland.ai API key might be incorrectly formatted or truncated.

**Symptoms:**
- 401 Unauthorized errors from Bland.ai
- "Invalid API key" messages

**Solution:** Verify your API key is complete and correctly copied.

---

## Fixes Applied

### ✅ Fix 1: API Key Validation
Added validation to check if API key is configured before making calls:
```typescript
private validateApiKey() {
  if (!this.apiKey || this.apiKey.trim() === '') {
    throw new Error('BLAND_AI_API_KEY is not configured...');
  }
}
```

### ✅ Fix 2: Enhanced Error Logging
Added detailed logging for debugging:
- API key configuration status
- Webhook URL configuration
- Full error responses from Bland.ai
- Request/response debugging

### ✅ Fix 3: Environment Checker API
Created `/api/env-check` endpoint to verify all environment variables.

### ✅ Fix 4: AI Calls Debug Endpoint
Created `/api/ai-calls/debug` endpoint for AI-specific diagnostics.

---

## Deployment Checklist

### Step 1: Set Environment Variables

#### Required (Core Functionality):
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres:password@host:5432/postgres
NEXTAUTH_SECRET=your-secret-key-min-32-chars
NEXTAUTH_URL=https://your-domain.com  # Must be HTTPS for webhooks!
```

#### Required (AI Features):
```bash
BLAND_AI_API_KEY=org_your_bland_ai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here  # Optional but recommended
```

#### Optional (Email Alerts):
```bash
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
```

### Step 2: Platform-Specific Instructions

#### Vercel:
1. Go to your project: https://vercel.com/dashboard
2. Click on your project
3. Go to **Settings** → **Environment Variables**
4. Add each variable:
   - Name: `BLAND_AI_API_KEY`
   - Value: `org_your_key_here`
   - Environment: Production, Preview, Development
5. Click **Save**
6. **Redeploy** your application

#### Netlify:
1. Go to: https://app.netlify.com
2. Select your site
3. Go to **Site settings** → **Environment variables**
4. Click **Add a variable**
5. Add each variable
6. Click **Save**
7. **Trigger a new deploy**

#### Railway/Render:
1. Go to your project dashboard
2. Navigate to **Variables** or **Environment**
3. Add each variable
4. Save and redeploy

### Step 3: Verify Configuration

#### Test 1: Check Environment Variables
```bash
# Visit this URL in your browser:
https://your-domain.com/api/env-check
```

Expected response:
```json
{
  "success": true,
  "message": "All required environment variables are set!",
  "warnings": {
    "missingAI": null,
    "notHttps": null
  }
}
```

#### Test 2: Check AI Calls Configuration
```bash
# Visit this URL (requires authentication):
https://your-domain.com/api/ai-calls/debug
```

Expected response:
```json
{
  "success": true,
  "diagnostics": {
    "configuration": {
      "blandApiKeyConfigured": true,
      "isHttps": true,
      "webhookUrl": "https://your-domain.com/api/ai-calls/webhook"
    },
    "status": {
      "canMakeCalls": true,
      "webhooksEnabled": true
    },
    "recommendations": []
  }
}
```

### Step 4: Test AI Call Initiation

1. **Sign in** to your deployed application
2. Go to **Leads** → **Create New Lead**
3. Fill in lead details with a **valid phone number**
4. Check **"Make AI call immediately"**
5. Click **Create Lead**
6. Watch for success/error messages

### Step 5: Monitor Logs

#### Check Server Logs:
Look for these log messages:
```
=== AI CALL INITIATION DEBUG ===
User ID: ...
Phone Number: ...
BLAND_AI_API_KEY configured: true
================================
Bland.ai call initiated successfully: { call_id: '...' }
```

#### Check Browser Console:
- Open Developer Tools (F12)
- Go to Console tab
- Look for any error messages

#### Check Bland.ai Dashboard:
1. Go to https://app.bland.ai
2. Navigate to **Calls** section
3. Verify your call appears in the list

---

## Troubleshooting

### Issue: "BLAND_AI_API_KEY is not configured"
**Solution:**
1. Verify the variable is set in your deployment platform
2. Check for typos in the variable name (case-sensitive!)
3. Ensure there are no extra spaces in the value
4. Redeploy after adding the variable

### Issue: "Failed to initiate call: 401 Unauthorized"
**Solution:**
1. Verify your Bland.ai API key is correct
2. Check if the key has expired
3. Ensure you're using the correct key format (starts with `org_`)
4. Generate a new API key from Bland.ai dashboard

### Issue: Calls initiate but status never updates
**Solution:**
1. Verify `NEXTAUTH_URL` is HTTPS
2. Check webhook URL is accessible: `https://your-domain.com/api/ai-calls/webhook`
3. Verify no firewall is blocking webhook requests
4. Check Bland.ai dashboard for webhook delivery status

### Issue: "Phone number format invalid"
**Solution:**
1. Ensure phone number includes country code
2. Format: `+1234567890` (E.164 format)
3. Remove spaces, dashes, or parentheses

---

## Quick Diagnostic Commands

### Check if API key is set:
```bash
curl https://your-domain.com/api/env-check
```

### Check AI calls configuration:
```bash
curl -H "Cookie: your-session-cookie" https://your-domain.com/api/ai-calls/debug
```

### Test call initiation (requires auth):
```bash
curl -X POST https://your-domain.com/api/ai-calls \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "phoneNumber": "+1234567890",
    "customTask": "Test call",
    "voice": "maya",
    "maxDuration": 60
  }'
```

---

## Success Indicators

✅ Environment check returns `success: true`  
✅ AI debug shows `canMakeCalls: true`  
✅ Webhook URL is HTTPS  
✅ Lead creation shows "AI call initiated successfully!"  
✅ Call appears in Bland.ai dashboard  
✅ Call status updates in your database  

---

## Support

If issues persist after following this guide:

1. **Check server logs** for detailed error messages
2. **Verify Bland.ai account** has sufficient credits
3. **Test with Bland.ai API directly** using curl/Postman
4. **Contact Bland.ai support** if API issues persist
5. **Review Bland.ai documentation**: https://docs.bland.ai

---

## Additional Resources

- Bland.ai Dashboard: https://app.bland.ai
- Bland.ai API Docs: https://docs.bland.ai
- Vercel Environment Variables: https://vercel.com/docs/environment-variables
- Netlify Environment Variables: https://docs.netlify.com/environment-variables/overview/
