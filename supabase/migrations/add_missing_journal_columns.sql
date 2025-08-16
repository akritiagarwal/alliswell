-- Add all missing columns to journal table
ALTER TABLE journal 
ADD COLUMN IF NOT EXISTS entry_type TEXT DEFAULT 'text',
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS email_from TEXT,
ADD COLUMN IF NOT EXISTS email_subject TEXT,
ADD COLUMN IF NOT EXISTS feelings JSONB;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_journal_entry_type ON journal(entry_type);
CREATE INDEX IF NOT EXISTS idx_journal_email_from ON journal(email_from);
CREATE INDEX IF NOT EXISTS idx_journal_created_at ON journal(created_at);
CREATE INDEX IF NOT EXISTS idx_journal_feelings ON journal USING GIN(feelings);

-- Add email digest consent to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS email_digest_consent BOOLEAN DEFAULT false;

-- Create index for email consent queries
CREATE INDEX IF NOT EXISTS idx_users_email_consent ON users(email_digest_consent); 