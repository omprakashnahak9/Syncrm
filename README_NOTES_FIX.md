# 🚨 QUICK FIX: "Failed to save notes"

## The Problem
Missing `notes` column in database.

## The Solution (30 seconds)

### 1. Open Supabase
https://supabase.com/dashboard → Your Project → SQL Editor

### 2. Run This
```sql
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;
```

### 3. Done! ✅
Refresh your app and try saving notes again.

---

## Need Help?

- 📖 **Visual Guide**: http://localhost:3000/fix-notes.html
- 🔍 **Check Status**: http://localhost:3000/api/check-schema
- 📚 **Full Docs**: See `NOTES_ISSUE_SUMMARY.md`

---

**That's it!** Just one SQL command fixes everything.
