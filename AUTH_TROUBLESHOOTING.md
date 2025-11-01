# Authentication Troubleshooting Guide

## Issue: "User not found: TypeError: fetch failed"

This error indicates the authentication system cannot connect to the Supabase database.

---

## Quick Diagnosis

### Step 1: Test Database Connection

Visit: `http://localhost:3000/api/test-auth`

**Expected Good Response:**
```json
{
  "success": true,
  "message": "Database connection successful",
  "userCount": 1,
  "sampleUsers": [
    {
      "id": "...",
      "email": "omprakash.bytix@gmail.com",
      "name": "..."
    }
  ]
}
```

**If you see an error:**
- Check the error details
- Verify Supabase credentials
- Check if User table exists

### Step 2: Check Server Logs

Look for these logs in your terminal:

```
=== SUPABASE CONFIGURATION ===
Supabase URL: https://jdzppxorrzutobcflobt.supabase.co
Anon Key configured: true
Service Role Key configured: true
==============================
✅ Supabase clients initialized successfully
```

### Step 3: Try to Sign In

When you attempt to sign in, check the logs for:

```
=== AUTH DEBUG ===
Attempting to authenticate: omprakash.bytix@gmail.com
Supabase URL: https://jdzppxorrzutobcflobt.supabase.co
Service Role Key configured: true
```

---

## Common Issues & Fixes

### Issue 1: No Users in Database

**Symptom:** Test shows `userCount: 0`

**Solution:** Create a user account

1. Go to: `http://localhost:3000/auth/signup`
2. Create an account with:
   - Email: `omprakash.bytix@gmail.com`
   - Password: `@Om969240`
3. Try signing in again

### Issue 2: Supabase Connection Failed

**Symptom:** Error code `PGRST116` or connection timeout

**Possible Causes:**
1. **Wrong Supabase URL** - Check `.env.local`
2. **Invalid API Keys** - Regenerate from Supabase dashboard
3. **Network Issues** - Check internet connection
4. **Supabase Project Paused** - Check Supabase dashboard

**Solution:**
1. Go to: https://supabase.com/dashboard
2. Select your project: `jdzppxorrzutobcflobt`
3. Go to **Settings** → **API**
4. Copy the correct values:
   - Project URL
   - anon/public key
   - service_role key
5. Update `.env.local`
6. Restart dev server: `npm run dev`

### Issue 3: User Table Doesn't Exist

**Symptom:** Error `relation "User" does not exist`

**Solution:** Run database migration

1. Go to Supabase SQL Editor: https://supabase.com/dashboard/project/jdzppxorrzutobcflobt/sql
2. Run this SQL:

```sql
-- Create User table
CREATE TABLE IF NOT EXISTS "User" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT,
    email TEXT UNIQUE NOT NULL,
    "emailVerified" TIMESTAMPTZ,
    image TEXT,
    password TEXT,
    role TEXT NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Check if user exists
SELECT * FROM "User" WHERE email = 'omprakash.bytix@gmail.com';
```

### Issue 4: Password Not Hashed

**Symptom:** User exists but password comparison fails

**Solution:** Ensure password is hashed with bcrypt

If you manually created a user, the password must be hashed:

```javascript
// In Node.js or browser console
const bcrypt = require('bcryptjs');
const hashedPassword = await bcrypt.hash('@Om969240', 10);
console.log(hashedPassword);
// Use this hashed value in the database
```

### Issue 5: RLS (Row Level Security) Blocking Access

**Symptom:** User exists but query returns empty

**Solution:** Disable RLS for User table or add policies

```sql
-- Option 1: Disable RLS (for development only)
ALTER TABLE "User" DISABLE ROW LEVEL SECURITY;

-- Option 2: Add policy for service role
CREATE POLICY "Service role can access all users"
ON "User"
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
```

---

## Step-by-Step Fix

### 1. Verify Environment Variables

Check `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://jdzppxorrzutobcflobt.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Test Database Connection

```bash
curl http://localhost:3000/api/test-auth
```

### 3. Check User Table

Go to Supabase Table Editor:
https://supabase.com/dashboard/project/jdzppxorrzutobcflobt/editor

Look for `User` table and verify:
- Table exists
- Has at least one user
- Password column is populated
- Email matches what you're trying to sign in with

### 4. Create User if Missing

Option A: Use Signup Page
```
http://localhost:3000/auth/signup
```

Option B: Use SQL
```sql
INSERT INTO "User" (id, email, name, password, role, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid()::text,
  'omprakash.bytix@gmail.com',
  'Om Prakash',
  '$2a$10$YourHashedPasswordHere',  -- Use bcrypt to hash
  'ADMIN',
  NOW(),
  NOW()
);
```

### 5. Restart Dev Server

```bash
# Stop the server (Ctrl+C)
# Start again
npm run dev
```

### 6. Try Signing In

Go to: `http://localhost:3000/auth/signin`

Watch the terminal logs for detailed error messages.

---

## Diagnostic Commands

### Check if server is running:
```bash
curl http://localhost:3000/api/env-check
```

### Test database connection:
```bash
curl http://localhost:3000/api/test-auth
```

### Check Supabase status:
```bash
curl https://jdzppxorrzutobcflobt.supabase.co/rest/v1/
```

---

## Expected Successful Flow

1. **Server starts:**
   ```
   ✅ Supabase clients initialized successfully
   ```

2. **Visit signin page:**
   ```
   GET /auth/signin 200
   ```

3. **Enter credentials and submit:**
   ```
   === AUTH DEBUG ===
   Attempting to authenticate: omprakash.bytix@gmail.com
   User found, verifying password...
   Authentication successful for: omprakash.bytix@gmail.com
   ==================
   POST /api/auth/callback/credentials 200
   ```

4. **Redirect to dashboard:**
   ```
   GET /dashboard 200
   ```

---

## Still Not Working?

1. **Check Supabase Dashboard:**
   - Is project active?
   - Are there any alerts?
   - Check API settings

2. **Check Network:**
   - Can you access Supabase URL in browser?
   - Any firewall blocking connections?

3. **Check Logs:**
   - Look for detailed error messages
   - Check both browser console and terminal

4. **Try Fresh Signup:**
   - Create a new account
   - Use a different email
   - See if that works

5. **Reset Database:**
   - Drop and recreate User table
   - Run migrations again
   - Create test user

---

## Contact Support

If none of these solutions work:

1. Share the output of `/api/test-auth`
2. Share the server logs when attempting signin
3. Share any error messages from Supabase dashboard
4. Verify your Supabase project is not paused or deleted
