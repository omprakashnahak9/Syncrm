-- Fix nextSteps column type
-- Change from array type to TEXT to store newline-separated steps

-- Check current type
SELECT column_name, data_type, udt_name
FROM information_schema.columns 
WHERE table_name = 'AICall' 
AND column_name = 'nextSteps';

-- If it's an array type (_text), change it to TEXT
ALTER TABLE "AICall" 
ALTER COLUMN "nextSteps" TYPE TEXT USING "nextSteps"::TEXT;

-- Verify the change
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'AICall' 
AND column_name = 'nextSteps';
