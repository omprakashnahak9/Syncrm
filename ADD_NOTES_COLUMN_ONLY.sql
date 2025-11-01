-- Add notes column to existing AICall table
ALTER TABLE "AICall" ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'AICall' 
AND column_name = 'notes';
