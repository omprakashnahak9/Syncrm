-- Add email tracking fields to AICall table
ALTER TABLE "AICall" 
ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

-- Create index for faster queries on emailSent
CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");
