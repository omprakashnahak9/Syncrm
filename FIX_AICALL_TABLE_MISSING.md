# 🚨 CRITICAL FIX: AICall Table Does Not Exist

## The Real Problem

The error **"relation 'AICall' does not exist"** means the entire AICall table is missing from your database, not just the notes column.

## The Complete Solution

### Step 1: Create the AICall Table

1. **Go to Supabase Dashboard**
   - Visit: https://supabase.com/dashboard
   - Select your project: `jdzppxorrzutobcflobt`

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Copy and Run the Complete SQL**
   - Open the file: `CREATE_AICALL_TABLE.sql`
   - Copy ALL the SQL from that file
   - Paste it into the Supabase SQL Editor
   - Click "Run" or press `Ctrl+Enter`

### Step 2: Verify the Tables Were Created

Run this query in Supabase SQL Editor:

```sql
-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('AICall', 'CallTranscript');
```

You should see both tables listed.

### Step 3: Check Other Required Tables

Your app also needs these tables. Check if they exist:

```sql
-- List all tables in your database
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

**Required tables for the app**:
- `User` (for authentication)
- `Account` (for NextAuth)
- `Session` (for NextAuth)
- `Lead` (for lead management)
- `Customer` (for customer management)
- `AICall` (for AI calls) ← **This was missing!**
- `CallTranscript` (for call transcripts)
- `CallTemplate` (for call templates)
- `ActivityLog` (for activity tracking)

### Step 4: Create Missing Tables

If you're missing other tables, you need to set up the complete database schema. 

**Option A: Use Prisma to create all tables**

1. Make sure your `prisma/schema.prisma` has all models defined
2. Run:
   ```bash
   cd Syncrm
   npx prisma db push
   ```

**Option B: Run the setup script**

If you have a setup script:
```bash
cd Syncrm
npm run setup:supabase
```

## What the CREATE_AICALL_TABLE.sql Does

The SQL file creates:

1. **AICall table** with columns:
   - `id` - Unique identifier
   - `userId` - Who initiated the call
   - `leadId` / `customerId` - Who was called
   - `blandCallId` - Bland.ai call ID
   - `phoneNumber` - Phone number called
   - `task` - Call instructions
   - `status` - Call status (queued, in-progress, completed, etc.)
   - `answeredBy` - Who answered (human/voicemail)
   - `callLength` - Duration in seconds
   - `recordingUrl` - Audio recording URL
   - `summary` - AI-generated summary
   - `callSuccessful` - Was the call successful?
   - `userEngaged` - Did the user engage?
   - `userSentiment` - User's sentiment (positive/neutral/negative)
   - `nextSteps` - Recommended next steps
   - **`notes`** - User notes (the field you were trying to save!)
   - `createdAt` / `updatedAt` / `completedAt` - Timestamps

2. **CallTranscript table** for storing conversation:
   - `id` - Unique identifier
   - `callId` - Links to AICall
   - `speaker` - Who spoke (ai/human)
   - `text` - What was said
   - `timestamp` - When in the call
   - `sequenceNumber` - Order of messages

3. **Indexes** for fast queries
4. **Triggers** for auto-updating timestamps

## Why This Happened

Possible reasons:

1. **Database not initialized**: The app was deployed but database tables weren't created
2. **Migration not run**: Prisma migrations weren't executed
3. **Manual setup incomplete**: Tables were created manually but AICall was missed
4. **Different database**: You might be pointing to a different database than expected

## Verification After Fix

1. **Check the API**:
   ```
   http://localhost:3000/api/check-schema
   ```
   Should now show the table exists with all columns

2. **Test Creating a Call**:
   - Go to AI Calls page
   - Click "New AI Call"
   - Try to initiate a call
   - Should work without errors

3. **Test Saving Notes**:
   - View any call details
   - Add notes
   - Click "Save Notes"
   - Should see "Notes saved successfully" ✅

## Complete Database Setup

If you need to set up the entire database from scratch, here's the order:

1. **Auth tables** (User, Account, Session, VerificationToken)
2. **CRM tables** (Lead, Customer, Product, Inventory)
3. **AI Call tables** (AICall, CallTranscript, CallTemplate)
4. **Activity tables** (ActivityLog)
5. **Other tables** (Order, Invoice, etc.)

Check if you have a complete schema file or migration directory.

## Need the Complete Schema?

If you need to create all tables, let me know and I can:
1. Generate the complete Prisma schema
2. Create SQL files for all tables
3. Set up proper relationships and constraints

## Troubleshooting

### Error: "permission denied"
- Make sure you're using the service role key
- Check your `.env.local` has `SUPABASE_SERVICE_ROLE_KEY`

### Error: "syntax error"
- Make sure you copied the ENTIRE SQL file
- Check for any copy-paste issues
- Try running sections one at a time

### Error: "column already exists"
- Good! The table was partially created
- Just run the parts that are missing

### Still not working?
1. Check Supabase logs in the dashboard
2. Verify your database connection string
3. Make sure you're on the correct project
4. Try restarting your dev server

---

**Status**: 🔴 Critical - Database table missing
**Priority**: High - App won't work without this
**Time to Fix**: 2-5 minutes
**Difficulty**: Easy - Just run the SQL
