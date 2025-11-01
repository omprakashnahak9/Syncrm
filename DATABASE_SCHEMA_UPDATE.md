# Database Schema Update Guide

## ✅ What This Update Does

This update ensures your database has all the necessary columns and indexes for:

1. **Notes Feature** - Add notes to AI calls
2. **Email Tracking** - Track when follow-up emails are sent
3. **Complete AICall Schema** - All fields for call management
4. **CallTranscript Table** - Store conversation transcripts
5. **Performance Indexes** - Optimize query performance
6. **Foreign Keys** - Maintain data integrity

## 🚀 Quick Start (Recommended)

### Option 1: Run SQL Directly in Supabase (Easiest)

1. **Open Supabase SQL Editor**
   - Go to: https://supabase.com/dashboard/project/jdzppxorrzutobcflobt/sql/new

2. **Copy and paste the entire contents of `APPLY_SCHEMA_UPDATES.sql`**

3. **Click "Run" (or press Ctrl+Enter)**

4. **Wait for completion** - You should see success messages

5. **Verify** - The verification queries at the end will show your schema

### Option 2: Use Prisma (For Development)

```bash
# 1. Generate Prisma Client with updated schema
npm run db:generate

# 2. Push schema changes to database
npm run db:push

# 3. Verify the changes
npm run db:studio
```

## 📋 What Gets Updated

### AICall Table - New/Updated Columns

| Column | Type | Description |
|--------|------|-------------|
| `notes` | TEXT | User notes about the call |
| `emailSent` | BOOLEAN | Whether follow-up email was sent |
| `emailSentAt` | TIMESTAMP | When the email was sent |
| `leadId` | TEXT | Associated lead ID |
| `customerId` | TEXT | Associated customer ID |
| `callSuccessful` | BOOLEAN | Whether call was successful |
| `userEngaged` | BOOLEAN | Whether user engaged in conversation |
| `userSentiment` | TEXT | User sentiment (positive/neutral/negative) |
| `nextSteps` | TEXT | Recommended next steps |
| `completedAt` | TIMESTAMP | When call was completed |

### CallTranscript Table - Structure

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT | Primary key |
| `callId` | TEXT | Reference to AICall |
| `speaker` | TEXT | Who spoke (assistant/human) |
| `text` | TEXT | What was said |
| `timestamp` | DOUBLE PRECISION | When it was said |
| `sequenceNumber` | INTEGER | Order in conversation |
| `createdAt` | TIMESTAMP | Record creation time |

### Indexes Created

- `AICall_userId_idx` - Fast user queries
- `AICall_userId_createdAt_idx` - Fast user + date queries
- `AICall_blandCallId_idx` - Fast Bland.ai ID lookups
- `AICall_status_idx` - Fast status filtering
- `AICall_emailSent_idx` - Fast email tracking queries
- `CallTranscript_callId_idx` - Fast transcript lookups
- `CallTranscript_callId_sequenceNumber_idx` - Fast ordered transcript retrieval

## 🔍 Verification

After running the update, verify everything is correct:

### Check AICall Table

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'AICall'
ORDER BY ordinal_position;
```

Expected columns: id, userId, leadId, customerId, blandCallId, phoneNumber, task, status, answeredBy, callLength, recordingUrl, summary, callSuccessful, userEngaged, userSentiment, nextSteps, **notes**, **emailSent**, **emailSentAt**, createdAt, updatedAt, completedAt

### Check CallTranscript Table

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'CallTranscript'
ORDER BY ordinal_position;
```

Expected columns: id, callId, speaker, text, timestamp, sequenceNumber, createdAt

### Check Indexes

```sql
SELECT tablename, indexname
FROM pg_indexes 
WHERE tablename IN ('AICall', 'CallTranscript')
ORDER BY tablename, indexname;
```

You should see all the indexes listed above.

## 🛠️ Troubleshooting

### Error: "relation AICall does not exist"

This means the table hasn't been created yet. The SQL script will create it automatically.

### Error: "column already exists"

This is normal! The script uses `ADD COLUMN IF NOT EXISTS` to safely add columns.

### Error: "constraint already exists"

This is also normal! The script handles existing constraints gracefully.

### Prisma Client Out of Sync

If you see Prisma errors after updating:

```bash
# Regenerate Prisma Client
npm run db:generate

# Restart your dev server
npm run dev
```

## 📝 After Update

Once the schema is updated, you can:

1. **Add Notes to Calls**
   - Open any AI call details
   - Add notes in the notes section
   - Click "Save Notes"

2. **Send Follow-up Emails**
   - Open completed call details
   - Click "Send Follow-up Email"
   - Email tracking is automatic

3. **View Call Transcripts**
   - Full conversation history
   - Speaker identification
   - Timestamp for each message

## 🔄 Rollback (If Needed)

If you need to rollback the changes:

```sql
-- Remove new columns (CAUTION: This deletes data!)
ALTER TABLE "AICall" DROP COLUMN IF EXISTS "notes";
ALTER TABLE "AICall" DROP COLUMN IF EXISTS "emailSent";
ALTER TABLE "AICall" DROP COLUMN IF EXISTS "emailSentAt";

-- Drop CallTranscript table (CAUTION: This deletes all transcripts!)
DROP TABLE IF EXISTS "CallTranscript";
```

## 📚 Related Files

- `prisma/schema.prisma` - Updated Prisma schema
- `APPLY_SCHEMA_UPDATES.sql` - SQL migration script
- `prisma/migrations/complete_aicall_schema.sql` - Detailed migration
- `scripts/apply-schema-updates.js` - Node.js migration script

## ✨ Features Enabled

After this update, you'll have:

- ✅ Full AI call management
- ✅ Call notes and annotations
- ✅ Email tracking and automation
- ✅ Complete conversation transcripts
- ✅ Performance-optimized queries
- ✅ Data integrity with foreign keys
- ✅ Automatic timestamp updates

## 🎉 Success!

If you see no errors and the verification queries show all expected columns and indexes, you're all set! 

Your database now has the complete schema for AI call management with notes and email tracking.

---

**Need Help?** Check the verification queries above or review the error messages in the SQL editor.
