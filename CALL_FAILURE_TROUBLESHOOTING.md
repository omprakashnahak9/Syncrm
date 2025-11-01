# Call Failure Troubleshooting Guide

## Issue: Calls showing "queued" but actually "Failed"

When you see a call stuck in "queued" status but it's actually failed, here are the common causes and fixes:

---

## Common Causes

### 1. **Invalid Phone Number Format** ❌

**Problem:** Phone number not in E.164 format

**Examples:**
```
❌ Wrong: 9692402032
❌ Wrong: (969) 240-2032
❌ Wrong: 969-240-2032
✅ Correct: +919692402032 (India)
✅ Correct: +19692402032 (US)
```

**Fix:** Always include country code with + prefix

### 2. **Bland.ai API Key Issues** ❌

**Problem:** API key invalid, expired, or incorrect

**Check:**
```bash
# Visit this URL:
http://localhost:3000/api/ai-calls/debug

# Look for:
"blandApiKeyConfigured": true
"blandApiKeyLength": 100+ (should be long)
```

**Fix:**
1. Go to https://app.bland.ai/settings
2. Copy your API key
3. Update `.env.local`:
   ```
   BLAND_AI_API_KEY=org_your_actual_key_here
   ```
4. Restart server: `npm run dev`

### 3. **Insufficient Credits** ❌

**Problem:** Bland.ai account has no credits

**Check:**
1. Go to https://app.bland.ai/billing
2. Check your credit balance
3. Each call costs ~$0.10-0.50 depending on duration

**Fix:** Add credits to your Bland.ai account

### 4. **Phone Number Not Callable** ❌

**Problem:** Number is invalid, disconnected, or blocked

**Common issues:**
- Landline numbers (some don't accept calls)
- Invalid/fake numbers
- Numbers that block automated calls
- International numbers without proper format

**Fix:** Test with a known working mobile number

### 5. **Bland.ai Service Issues** ❌

**Problem:** Bland.ai API is down or having issues

**Check:**
- https://status.bland.ai (if available)
- Bland.ai dashboard for alerts
- Try again in a few minutes

---

## Diagnostic Steps

### Step 1: Check Server Logs

Look for these in your terminal:

**Good logs:**
```
=== AI CALL INITIATION DEBUG ===
User ID: cly...
Phone Number: +919692402032
BLAND_AI_API_KEY configured: true
================================
Initiating Bland.ai call to: +919692402032
API Key configured: true
Bland.ai call initiated successfully: { call_id: 'abc123...' }
```

**Bad logs (API Key issue):**
```
❌ BLAND_AI_API_KEY is not configured
Error: BLAND_AI_API_KEY is not configured...
```

**Bad logs (Bland.ai error):**
```
Bland.ai call initiation error: ...
Response status: 401
Response data: { error: 'Invalid API key' }
```

### Step 2: Test with Simple Call

Use the test endpoint:

```bash
curl -X POST http://localhost:3000/api/ai-calls/test-call \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"phoneNumber": "+919692402032"}'
```

Or create a simple test in your browser console:

```javascript
fetch('/api/ai-calls/test-call', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ phoneNumber: '+919692402032' })
})
.then(r => r.json())
.then(data => console.log(data))
```

### Step 3: Check Bland.ai Dashboard

1. Go to https://app.bland.ai/calls
2. Look for your call attempt
3. Check the error message if any
4. Common errors:
   - "Invalid phone number"
   - "Insufficient credits"
   - "Invalid API key"
   - "Rate limit exceeded"

### Step 4: Verify Phone Number Format

```javascript
// Test phone number format
const phoneNumber = "+919692402032"

// Should be:
// - Start with +
// - Country code (91 for India, 1 for US)
// - No spaces, dashes, or parentheses
// - 10-15 digits total

console.log('Valid format:', /^\+[1-9]\d{1,14}$/.test(phoneNumber))
```

---

## Quick Fixes

### Fix 1: Correct Phone Number Format

```javascript
// Before
const phone = "9692402032"

// After (India)
const phone = "+919692402032"

// After (US)
const phone = "+19692402032"
```

### Fix 2: Verify API Key

```bash
# Check if API key is set
curl http://localhost:3000/api/env-check

# Should show:
{
  "envVars": {
    "BLAND_AI_API_KEY": true  ← Should be true
  }
}
```

### Fix 3: Test with Known Working Number

Try with your own mobile number first:

```
+91XXXXXXXXXX (your number)
```

### Fix 4: Check Bland.ai Credits

```bash
# Go to Bland.ai dashboard
https://app.bland.ai/billing

# Add credits if balance is $0
```

---

## Error Messages & Solutions

### "Invalid phone number"
**Solution:** Use E.164 format: `+[country code][number]`

### "Invalid API key" or "Unauthorized"
**Solution:** 
1. Get new API key from Bland.ai
2. Update `.env.local`
3. Restart server

### "Insufficient credits"
**Solution:** Add credits at https://app.bland.ai/billing

### "Rate limit exceeded"
**Solution:** Wait a few minutes, then try again

### "Call failed immediately"
**Possible causes:**
- Number is invalid
- Number doesn't accept calls
- Number is disconnected
- Try a different number

---

## Testing Checklist

- [ ] Phone number in E.164 format (+country code)
- [ ] API key is set in `.env.local`
- [ ] API key is valid (check Bland.ai dashboard)
- [ ] Bland.ai account has credits
- [ ] Phone number is a working mobile number
- [ ] Server logs show successful initiation
- [ ] No errors in browser console
- [ ] Call appears in Bland.ai dashboard

---

## Still Not Working?

### 1. Check Bland.ai Dashboard
- Go to https://app.bland.ai/calls
- Find your call attempt
- Read the error message
- Follow Bland.ai's suggestions

### 2. Test with Bland.ai Directly
Use their API playground or curl:

```bash
curl -X POST https://api.bland.ai/v1/calls \
  -H "Authorization: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+919692402032",
    "task": "Test call",
    "voice": "maya"
  }'
```

### 3. Contact Bland.ai Support
- Email: support@bland.ai
- Dashboard: https://app.bland.ai/support
- Provide: Call ID, error message, phone number format

---

## Prevention Tips

1. **Always validate phone numbers** before calling
2. **Test with your own number** first
3. **Monitor Bland.ai credits** regularly
4. **Check server logs** for errors
5. **Use E.164 format** consistently

---

## Example Working Call

```javascript
// This should work if everything is configured correctly
const callRequest = {
  phoneNumber: "+919692402032", // Your mobile number
  customTask: "This is a test call. Please say 'test successful'.",
  voice: "maya",
  maxDuration: 60
}

// Make the call
fetch('/api/ai-calls', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(callRequest)
})
.then(r => r.json())
.then(data => {
  console.log('Call initiated:', data)
  // Should see: { success: true, call: {...}, blandCallId: '...' }
})
```

---

**Need more help?** Share your server logs and Bland.ai dashboard error message!
