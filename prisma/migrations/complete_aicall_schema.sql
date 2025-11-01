-- Complete AICall and CallTranscript schema migration
-- This migration ensures all tables, columns, and indexes are properly set up

-- ============================================
-- 1. Create AICall table with all columns
-- ============================================
CREATE TABLE IF NOT EXISTS "AICall" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "leadId" TEXT,
  "customerId" TEXT,
  "blandCallId" TEXT NOT NULL UNIQUE,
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

-- ============================================
-- 2. Add missing columns if table exists
-- ============================================
-- Add notes column if it doesn't exist
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- Add email tracking columns if they don't exist
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

-- Ensure all other columns exist (for existing tables)
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "userId" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "leadId" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "customerId" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "blandCallId" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "phoneNumber" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "task" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "status" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "answeredBy" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "callLength" INTEGER;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "recordingUrl" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "summary" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "callSuccessful" BOOLEAN;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "userEngaged" BOOLEAN;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "userSentiment" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "nextSteps" TEXT;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);

-- ============================================
-- 3. Create CallTranscript table
-- ============================================
CREATE TABLE IF NOT EXISTS "CallTranscript" (
  "id" TEXT PRIMARY KEY,
  "callId" TEXT NOT NULL,
  "speaker" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "timestamp" DOUBLE PRECISION NOT NULL,
  "sequenceNumber" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 4. Create all necessary indexes
-- ============================================
-- AICall indexes
CREATE INDEX IF NOT EXISTS "AICall_userId_idx" ON "AICall"("userId");
CREATE INDEX IF NOT EXISTS "AICall_userId_createdAt_idx" ON "AICall"("userId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "AICall_blandCallId_idx" ON "AICall"("blandCallId");
CREATE INDEX IF NOT EXISTS "AICall_status_idx" ON "AICall"("status");
CREATE INDEX IF NOT EXISTS "AICall_leadId_idx" ON "AICall"("leadId");
CREATE INDEX IF NOT EXISTS "AICall_customerId_idx" ON "AICall"("customerId");
CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");

-- CallTranscript indexes
CREATE INDEX IF NOT EXISTS "CallTranscript_callId_idx" ON "CallTranscript"("callId");
CREATE INDEX IF NOT EXISTS "CallTranscript_callId_sequenceNumber_idx" ON "CallTranscript"("callId", "sequenceNumber");

-- ============================================
-- 5. Add foreign key constraints
-- ============================================
-- Add foreign key for userId (only if User table exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'User') THEN
    -- Drop existing constraint if it exists
    ALTER TABLE "AICall" DROP CONSTRAINT IF EXISTS "AICall_userId_fkey";
    -- Add the constraint
    ALTER TABLE "AICall" ADD CONSTRAINT "AICall_userId_fkey" 
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign key for CallTranscript
DO $$ 
BEGIN
  -- Drop existing constraint if it exists
  ALTER TABLE "CallTranscript" DROP CONSTRAINT IF EXISTS "CallTranscript_callId_fkey";
  -- Add the constraint
  ALTER TABLE "CallTranscript" ADD CONSTRAINT "CallTranscript_callId_fkey" 
    FOREIGN KEY ("callId") REFERENCES "AICall"("id") ON DELETE CASCADE;
END $$;

-- ============================================
-- 6. Create trigger for auto-updating updatedAt
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS update_aicall_updated_at ON "AICall";
CREATE TRIGGER update_aicall_updated_at
    BEFORE UPDATE ON "AICall"
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 7. Verify the schema
-- ============================================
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
  indexname, 
  indexdef
FROM pg_indexes 
WHERE tablename IN ('AICall', 'CallTranscript')
ORDER BY tablename, indexname;
