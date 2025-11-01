# Fix: "Failed to save notes" Error

## Problem
The AICall table is missing the `notes` column, which causes the "Failed to save notes" error when trying to save notes in the Call Details dialog.

## Solution

### Option 1: Run SQL in Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste this SQL:

```sql
-- Add notes column to AICall table
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS "AICall_userId_createdAt_idx" ON "AICall"("userId", "createdAt" DESC);
```

6. Click **Run** or press `Ctrl+Enter`
7. You should see "Success. No rows returned"

### Option 2: Run via Command Line

If you have the Supabase CLI installed:

```bash
cd Syncrm
supabase db execute --file prisma/migrations/add_notes_to_aicall.sql
```

### Option 3: Run via psql

If you have PostgreSQL client installed:

```bash
psql "postgresql://postgres:om9692402032@db.jdzppxorrzutobcflobt.supabase.co:5432/postgres" -f prisma/migrations/add_notes_to_aicall.sql
```

## Verification

After running the migration, test the fix:

1. Refresh your application
2. Go to AI Calls page
3. Click "View Details" on any call
4. Add some text in the Notes field
5. Click "Save Notes"
6. You should see "Notes saved successfully" ✅

## What This Does

- Adds a `notes` TEXT column to the AICall table
- Creates an index on `userId` and `createdAt` for better query performance
- Uses `IF NOT EXISTS` to safely run multiple times without errors

## Technical Details

The error occurred because:
1. The frontend component expects a `notes` field on the AICall model
2. The database table didn't have this column
3. When the PUT request tried to update the notes, PostgreSQL returned an error

This migration adds the missing column to fix the issue.
