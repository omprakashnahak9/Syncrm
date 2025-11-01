# 🔧 Fix: Conversation Not Showing

## Problem
The "View Full Conversation" button isn't appearing because transcripts aren't being saved to the database.

## Root Cause
The `CallTranscript` table might not exist in your database.

## Solution (1 minute)

### Step 1: Create the CallTranscript Table

1. Go to: https://supabase.com/dashboard
2. Open **SQL Editor** → **New Query**
3. Copy and paste the SQL from `CREATE_CALLTRANSCRIPT_TABLE.sql`
4. Click **Run**

### Step 2: Refresh Call Data

1. Go to AI Calls page
2. Click "Refresh" button
3. Open any call details
4. The transcript should now be fetched and saved

### Step 3: See the Conversation

After the table is created and data is refreshed:

1. Open Call Details
2. Look for **"Quick Actions"** section (after Contact info)
3. Click **"View Full Conversation"** button
4. It will scroll down to show the full transcript

## What the Button Does

The "View Full Conversation" button:
- Shows the number of messages (e.g., "View Full Conversation (13 messages)")
- Smoothly scrolls down to the transcript section
- Only appears when transcript data exists

## Where to Find It

The button is located in the Call Details dialog:
1. Status, Duration, Phone Number, Answered By
2. Contact (name, company, email)
3. **→ Quick Actions** ← HERE
4. Call Analysis
5. Summary
6. Next Steps
7. (scroll down)
8. Full Conversation Transcript

## If Still Not Showing

### Check 1: Table Exists
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_name = 'CallTranscript';
```

### Check 2: Data Exists
```sql
SELECT COUNT(*) as transcript_count
FROM "CallTranscript";
```

### Check 3: Refresh the Call
Click the "Refresh" button in the Call Details dialog to fetch latest data from Bland.ai.

## Alternative: Scroll Down

If you don't see the button, you can always **scroll down** in the Call Details dialog to see the "Conversation Transcript" section directly.

---

**SQL File**: `CREATE_CALLTRANSCRIPT_TABLE.sql`  
**Time to Fix**: 1 minute  
**Difficulty**: Easy
