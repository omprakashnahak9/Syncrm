# 🧪 Test Gemini API

## Quick Test

### Option 1: Visual Web Interface (Easiest)

Visit: **http://localhost:3000/test-gemini.html**

This page will:
- ✅ Automatically test your API on load
- 🔑 Show if your API key is configured
- 🤖 Display a test response from Gemini
- ✨ Let you test custom prompts
- 📊 Show detailed API information

### Option 2: API Endpoint

Visit: **http://localhost:3000/api/test-gemini**

Or use curl:
```bash
curl http://localhost:3000/api/test-gemini
```

### Option 3: Custom Prompt Test

```bash
curl -X POST http://localhost:3000/api/test-gemini \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Say hello in 5 different languages"}'
```

## What to Expect

### ✅ Success Response
```json
{
  "success": true,
  "message": "Gemini AI is working correctly!",
  "apiKeyConfigured": true,
  "apiKeyPreview": "AIzaSyBjMo...",
  "testResponse": "Hello! Gemini AI is working correctly!",
  "model": "gemini-pro",
  "timestamp": "2025-10-29T..."
}
```

### ❌ Error Response (API Key Missing)
```json
{
  "success": false,
  "error": "GEMINI_API_KEY is not configured",
  "hint": "Add GEMINI_API_KEY to your .env.local file"
}
```

### ❌ Error Response (Invalid API Key)
```json
{
  "success": false,
  "error": "API key not valid. Please pass a valid API key.",
  "hint": "Check if your GEMINI_API_KEY is valid and has proper permissions"
}
```

## Your Current Configuration

From your `.env.local`:
```
GEMINI_API_KEY=AIzaSyBjMooxUFWxClbLn2U5k8yUG7nMbozHyoM
```

This should work! Let's test it.

## Troubleshooting

### Issue: "GEMINI_API_KEY is not configured"
**Solution**: 
1. Check `.env.local` has `GEMINI_API_KEY=...`
2. Restart your dev server: `npm run dev`
3. Try again

### Issue: "API key not valid"
**Solution**:
1. Go to https://makersuite.google.com/app/apikey
2. Create a new API key
3. Update `.env.local` with the new key
4. Restart dev server

### Issue: "Network Error"
**Solution**:
1. Make sure dev server is running: `npm run dev`
2. Check you're accessing the correct URL
3. Check console for errors (F12)

### Issue: Response is slow
**Normal**: First request can take 2-5 seconds
**Reason**: Cold start + model initialization
**Solution**: Subsequent requests will be faster

## Testing the AI Analysis Feature

Once Gemini is working, you can test the call analysis:

1. Go to AI Calls page
2. Open any completed call
3. Click "AI Re-analyze" button
4. Should work in 2-3 seconds! ✅

## API Limits

Google Gemini Free Tier:
- **60 requests per minute**
- **1,500 requests per day**
- **32,000 tokens per request**

This is more than enough for your CRM usage!

## Files Created

- `src/app/api/test-gemini/route.ts` - Test API endpoint
- `public/test-gemini.html` - Visual test interface
- `TEST_GEMINI_API.md` - This guide

## Quick Commands

```bash
# Test via browser
open http://localhost:3000/test-gemini.html

# Test via API
curl http://localhost:3000/api/test-gemini

# Test custom prompt
curl -X POST http://localhost:3000/api/test-gemini \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Tell me a joke"}'
```

## Next Steps

After confirming Gemini works:
1. ✅ Test the AI call analysis feature
2. ✅ Analyze your existing calls
3. ✅ Review the insights and next steps
4. ✅ Use the analysis for follow-ups

---

**Ready to test?** Visit: http://localhost:3000/test-gemini.html
