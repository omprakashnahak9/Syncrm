# Quick Fix: "Failed to save notes" ⚡

## The Problem
The `notes` column is missing from your AICall database table.

## The Fix (2 minutes)

### 1. Open Supabase SQL Editor
Go to: https://supabase.com/dashboard → Your Project → SQL Editor

### 2. Run This SQL
```sql
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;
```

### 3. Test It
- Refresh your app
- Open any AI call details
- Add notes and click "Save Notes"
- Should work! ✅

## Check First (Optional)
Visit: `http://localhost:3000/api/check-schema` to see if the column exists.

---

**That's it!** The issue is just a missing database column. The code is fine.

For detailed explanation, see: `NOTES_SAVE_FIX.md`
