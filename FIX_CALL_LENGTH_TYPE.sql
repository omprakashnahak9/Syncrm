-- Fix callLength column to accept decimal values
-- Bland.ai returns call_length as a decimal (e.g., 1.35) but the column is INTEGER

-- Change callLength from INTEGER to NUMERIC (or DECIMAL)
ALTER TABLE "AICall" 
ALTER COLUMN "callLength" TYPE NUMERIC USING "callLength"::NUMERIC;

-- Verify the change
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'AICall' 
AND column_name = 'callLength';
