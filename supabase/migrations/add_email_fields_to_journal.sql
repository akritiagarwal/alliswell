-- Add email-specific fields to journal table
ALTER TABLE journal 
ADD COLUMN IF NOT EXISTS email_from TEXT,
ADD COLUMN IF NOT EXISTS email_subject TEXT;

-- Add index for email queries
CREATE INDEX IF NOT EXISTS idx_journal_email_from ON journal(email_from);
CREATE INDEX IF NOT EXISTS idx_journal_entry_type ON journal(entry_type); 