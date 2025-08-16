-- Add theme and feelings columns to sessions table
ALTER TABLE sessions 
ADD COLUMN IF NOT EXISTS theme text,
ADD COLUMN IF NOT EXISTS feelings jsonb;

-- Add comment for documentation
COMMENT ON COLUMN sessions.theme IS 'Selected theme for the conversation (life-advice, emotional-reflection, etc.)';
COMMENT ON COLUMN sessions.feelings IS 'JSON object containing primaryFeelings array, energy number, and tags array'; 