-- Add email digest consent to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS email_digest_consent BOOLEAN DEFAULT false;

-- Create index for email consent queries
CREATE INDEX IF NOT EXISTS idx_users_email_consent ON users(email_digest_consent); 