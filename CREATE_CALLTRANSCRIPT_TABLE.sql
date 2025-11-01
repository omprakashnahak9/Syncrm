-- Create CallTranscript table if it doesn't exist
-- This table stores the conversation transcript for each call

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
CREATE INDEX IF NOT EXISTS "CallTranscript_callId_idx" ON "CallTranscript"("callId");
CREATE INDEX IF NOT EXISTS "CallTranscript_callId_sequence_idx" ON "CallTranscript"("callId", "sequenceNumber");

-- Add foreign key constraint (optional, only if AICall table exists)
-- ALTER TABLE "CallTranscript" ADD CONSTRAINT "CallTranscript_callId_fkey" 
-- FOREIGN KEY ("callId") REFERENCES "AICall"("id") ON DELETE CASCADE;

-- Verify the table was created
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'CallTranscript'
ORDER BY ordinal_position;
