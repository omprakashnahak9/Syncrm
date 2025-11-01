# 🚨 START HERE: Fix "Failed to save notes" Error

## What's Wrong?

The **AICall table doesn't exist** in your database. This is why you're getting the "Failed to save notes" error.

## Quick Fix (3 minutes)

### Step 1: Check What's Missing

Visit: **http://localhost:3000/api/check-tables**

This will show you which tables exist and which are missing.

### Step 2: Create the AICall Table

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select your project
   - Click "SQL Editor" → "New Query"

2. **Copy the Complete SQL**
   - Open the file: `CREATE_AICALL_TABLE.sql` in your project
   - Copy **ALL** the SQL (it's about 70 lines)
   - Paste it into Supabase SQL Editor

3. **Run It**
   - Click "Run" or press `Ctrl+Enter`
   - Wait for "Success" message

### Step 3: Verify It Works

1. Visit: `http://localhost:3000/api/check-schema`
   - Should show: `"hasNotesColumn": true`

2. Test in your app:
   - Go to AI Calls page
   - Click "View Details" on any call
   - Add notes and click "Save Notes"
   - Should work! ✅

## What If I'm Missing Other Tables Too?

If `/api/check-tables` shows you're missing multiple tables (User, Lead, Customer, etc.), you need to set up the complete database.

### Option 1: Use Prisma (Recommended)

```bash
cd Syncrm
npx prisma db push
```

This will create all tables defined in your `prisma/schema.prisma` file.

### Option 2: Run Setup Script

If you have a setup script:
```bash
cd Syncrm
npm run setup:supabase
```

### Option 3: Manual SQL

Create each table manually using SQL files in the `prisma/migrations/` directory.

## Files to Use

- **`CREATE_AICALL_TABLE.sql`** - Creates AICall and CallTranscript tables
- **`FIX_AICALL_TABLE_MISSING.md`** - Detailed explanation
- **`/api/check-tables`** - Check which tables exist
- **`/api/check-schema`** - Check AICall table structure

## Quick Links

- 📊 Check tables: http://localhost:3000/api/check-tables
- 🔍 Check schema: http://localhost:3000/api/check-schema
- 📖 Visual guide: http://localhost:3000/fix-notes.html
- 📚 Detailed docs: `FIX_AICALL_TABLE_MISSING.md`

## Still Stuck?

1. Make sure your dev server is running: `npm run dev`
2. Check your `.env.local` has correct Supabase credentials
3. Verify you're logged into the correct Supabase project
4. Check Supabase dashboard logs for errors

---

**TL;DR**: Run the SQL from `CREATE_AICALL_TABLE.sql` in your Supabase SQL Editor. That's it!
