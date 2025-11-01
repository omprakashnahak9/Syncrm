# 🔧 Fix: Database Type Error for callLength

## Problem Found!

The logs show:
```
Error updating call in database: {
  code: '22P02',
  message: 'invalid input syntax for type integer: "1.35"'
}
```

**Root Cause**: 
- Bland.ai returns `call_length` as a **decimal** (e.g., `1.35` seconds)
- Your database column `callLength` is type **INTEGER** (whole numbers only)
- PostgreSQL rejects the decimal value
- **Result**: Summary and transcript never get saved to database!

## The Fix (1 minute)

### Step 1: Run This SQL in Supabase

1. Go to: https://supabase.com/dashboard
2. Open **SQL Editor** → **New Query**
3. Paste this SQL:

```sql
ALTER TABLE "AICall" 
ALTER COLUMN "callLength" TYPE NUMERIC USING "callLength"::NUMERIC;
```

4. Click **Run**

### Step 2: Verify

Run this to check:
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'AICall' 
AND column_name = 'callLength';
```

Should show: `callLength | numeric`

### Step 3: Test

1. Make a new AI call (or wait for an existing one to refresh)
2. The summary and transcript should now save correctly
3. Click "AI Re-analyze" - should work! ✅

## Why This Happened

Bland.ai API returns:
```json
{
  "call_length": 1.35,  // ← Decimal number
  "summary": "...",
  "transcripts": [...]
}
```

But your database expected:
```sql
callLength INTEGER  // ← Whole numbers only (1, 2, 3...)
```

## After the Fix

The database will accept:
```sql
callLength NUMERIC  // ← Any number (1, 1.35, 2.5, etc.)
```

## What This Fixes

1. ✅ Call summaries will save to database
2. ✅ Transcripts will save to database  
3. ✅ AI Re-analyze will work
4. ✅ Call details will show correctly
5. ✅ No more database errors

## Quick Test

After running the SQL:
1. Refresh your AI Calls page
2. Open a call details
3. You should see the summary
4. Click "AI Re-analyze"
5. Should work! 🎉

---

**SQL File**: `FIX_CALL_LENGTH_TYPE.sql`  
**Time to Fix**: 1 minute  
**Difficulty**: Easy (just run one SQL command)
