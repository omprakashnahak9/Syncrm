-- ============================================
-- COMPLETE SCHEMA UPDATE FOR AICALL & CALLTRANSCRIPT
-- ============================================
-- Run this SQL in Supabase SQL Editor to ensure all
-- tables, columns, and indexes are properly set up
-- ============================================

-- Step 1: Ensure AICall table exists with all columns
-- ============================================
CREATE TABLE IF NOT EXISTS "AICall" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "leadId" TEXT,
  "customerId" TEXT,
  "blandCallId" TEXT NOT NULL,
  "phoneNumber" TEXT NOT NULL,
  "task" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "answeredBy" TEXT,
  "callLength" INTEGER,
  "recordingUrl" TEXT,
  "summary" TEXT,
  "callSuccessful" BOOLEAN,
  "userEngaged" BOOLEAN,
  "userSentiment" TEXT,
  "nextSteps" TEXT,
  "notes" TEXT,
  "emailSent" BOOLEAN DEFAULT FALSE,
  "emailSentAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3)
);

-- Step 2: Add missing columns to existing AICall table
-- ============================================
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "leadId" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "customerId" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "callSuccessful" BOOLEAN;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "userEngaged" BOOLEAN;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "userSentiment" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "nextSteps" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);

-- Step 3: Create CallTranscript table
-- ============================================
CREATE TABLE IF NOT EXISTS "CallTranscript" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  "callId" TEXT NOT NULL,
  "speaker" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "timestamp" DOUBLE PRECISION NOT NULL,
  "sequenceNumber" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
);

-- Step 4: Create indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS "AICall_userId_idx" ON "AICall"("userId");
CREATE INDEX IF NOT EXISTS "AICall_userId_createdAt_idx" ON "AICall"("userId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "AICall_blandCallId_idx" ON "AICall"("blandCallId");
CREATE INDEX IF NOT EXISTS "AICall_status_idx" ON "AICall"("status");
CREATE INDEX IF NOT EXISTS "AICall_leadId_idx" ON "AICall"("leadId");
CREATE INDEX IF NOT EXISTS "AICall_customerId_idx" ON "AICall"("customerId");
CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");

CREATE INDEX IF NOT EXISTS "CallTranscript_callId_idx" ON "CallTranscript"("callId");
CREATE INDEX IF NOT EXISTS "CallTranscript_callId_sequenceNumber_idx" ON "CallTranscript"("callId", "sequenceNumber");

-- Step 5: Add unique constraint on blandCallId
-- ============================================
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'AICall_blandCallId_key'
  ) THEN
    ALTER TABLE "AICall" ADD CONSTRAINT "AICall_blandCallId_key" UNIQUE ("blandCallId");
  END IF;
END $$;

-- Step 6: Add foreign key constraints
-- ============================================
DO $$ 
BEGIN
  -- Add foreign key for userId if User table exists
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'User') THEN
    ALTER TABLE "AICall" DROP CONSTRAINT IF EXISTS "AICall_userId_fkey";
    ALTER TABLE "AICall" ADD CONSTRAINT "AICall_userId_fkey" 
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;
  END IF;
  
  -- Add foreign key for CallTranscript
  ALTER TABLE "CallTranscript" DROP CONSTRAINT IF EXISTS "CallTranscript_callId_fkey";
  ALTER TABLE "CallTranscript" ADD CONSTRAINT "CallTranscript_callId_fkey" 
    FOREIGN KEY ("callId") REFERENCES "AICall"("id") ON DELETE CASCADE;
END $$;

-- Step 7: Create auto-update trigger for updatedAt
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_aicall_updated_at ON "AICall";
CREATE TRIGGER update_aicall_updated_at
    BEFORE UPDATE ON "AICall"
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify the schema is correct

-- Check AICall columns
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'AICall'
ORDER BY ordinal_position;

-- Check CallTranscript columns
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'CallTranscript'
ORDER BY ordinal_position;

-- Check indexes
SELECT 
  tablename, 
  indexname
FROM pg_indexes 
WHERE tablename IN ('AICall', 'CallTranscript')
ORDER BY tablename, indexname;

-- Check constraints
SELECT
  conname as constraint_name,
  contype as constraint_type
FROM pg_constraint
WHERE conrelid IN (
  SELECT oid FROM pg_class WHERE relname IN ('AICall', 'CallTranscript')
);
