-- Add notes column to AICall table
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS "AICall_userId_createdAt_idx" ON "AICall"("userId", "createdAt" DESC);
