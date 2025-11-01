-- Create AICall table with all necessary columns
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
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "completedAt" TIMESTAMP WITH TIME ZONE
);

-- Create CallTranscript table for storing conversation transcripts
CREATE TABLE IF NOT EXISTS "CallTranscript" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  "callId" TEXT NOT NULL,
  "speaker" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "timestamp" NUMERIC NOT NULL,
  "sequenceNumber" INTEGER NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "AICall_userId_idx" ON "AICall"("userId");
CREATE INDEX IF NOT EXISTS "AICall_userId_createdAt_idx" ON "AICall"("userId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "AICall_blandCallId_idx" ON "AICall"("blandCallId");
CREATE INDEX IF NOT EXISTS "AICall_status_idx" ON "AICall"("status");
CREATE INDEX IF NOT EXISTS "AICall_leadId_idx" ON "AICall"("leadId");
CREATE INDEX IF NOT EXISTS "AICall_customerId_idx" ON "AICall"("customerId");

CREATE INDEX IF NOT EXISTS "CallTranscript_callId_idx" ON "CallTranscript"("callId");
CREATE INDEX IF NOT EXISTS "CallTranscript_callId_sequence_idx" ON "CallTranscript"("callId", "sequenceNumber");

-- Add foreign key constraints (optional, only if User, Lead, Customer tables exist)
-- Uncomment these if you have those tables:
-- ALTER TABLE "AICall" ADD CONSTRAINT "AICall_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;
-- ALTER TABLE "AICall" ADD CONSTRAINT "AICall_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE SET NULL;
-- ALTER TABLE "AICall" ADD CONSTRAINT "AICall_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL;
-- ALTER TABLE "CallTranscript" ADD CONSTRAINT "CallTranscript_callId_fkey" FOREIGN KEY ("callId") REFERENCES "AICall"("id") ON DELETE CASCADE;

-- Create a function to automatically update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to auto-update updatedAt
DROP TRIGGER IF EXISTS update_aicall_updated_at ON "AICall";
CREATE TRIGGER update_aicall_updated_at
    BEFORE UPDATE ON "AICall"
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
