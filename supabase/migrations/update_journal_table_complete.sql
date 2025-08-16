-- Complete journal table update with all missing fields
ALTER TABLE journal 
ADD COLUMN IF NOT EXISTS session_id UUID REFERENCES sessions(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS entry_type TEXT DEFAULT 'text',
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS summary TEXT,
ADD COLUMN IF NOT EXISTS email_from TEXT,
ADD COLUMN IF NOT EXISTS email_subject TEXT,
ADD COLUMN IF NOT EXISTS feelings JSONB,
ADD COLUMN IF NOT EXISTS hume_snapshot JSONB,
ADD COLUMN IF NOT EXISTS resource_id TEXT REFERENCES resources(id) ON DELETE SET NULL;

-- Add missing columns to sessions table
ALTER TABLE sessions 
ADD COLUMN IF NOT EXISTS theme TEXT,
ADD COLUMN IF NOT EXISTS feelings JSONB;

-- Rename existing columns to match new schema
ALTER TABLE journal 
RENAME COLUMN title TO old_title;

ALTER TABLE journal 
RENAME COLUMN body TO old_body;

ALTER TABLE journal 
RENAME COLUMN mood_snapshot TO old_mood_snapshot;

-- Migrate old data to new structure
UPDATE journal 
SET content = COALESCE(old_body, old_title),
    summary = CASE 
        WHEN old_title IS NOT NULL AND old_title != '' THEN old_title
        ELSE 'Journal entry'
    END,
    feelings = old_mood_snapshot
WHERE content IS NULL;

-- Drop old columns after migration
ALTER TABLE journal 
DROP COLUMN IF EXISTS old_title,
DROP COLUMN IF EXISTS old_body,
DROP COLUMN IF EXISTS old_mood_snapshot;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_journal_entry_type ON journal(entry_type);
CREATE INDEX IF NOT EXISTS idx_journal_email_from ON journal(email_from);
CREATE INDEX IF NOT EXISTS idx_journal_created_at ON journal(created_at);
CREATE INDEX IF NOT EXISTS idx_journal_feelings ON journal USING GIN(feelings);
CREATE INDEX IF NOT EXISTS idx_journal_session_id ON journal(session_id);
CREATE INDEX IF NOT EXISTS idx_journal_resource_id ON journal(resource_id);
CREATE INDEX IF NOT EXISTS idx_sessions_theme ON sessions(theme);
CREATE INDEX IF NOT EXISTS idx_sessions_feelings ON sessions USING GIN(feelings);

-- Add email digest consent to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS email_digest_consent BOOLEAN DEFAULT false;

-- Create index for email consent queries
CREATE INDEX IF NOT EXISTS idx_users_email_consent ON users(email_digest_consent); 