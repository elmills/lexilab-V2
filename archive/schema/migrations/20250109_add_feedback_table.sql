-- Migration: Add feedback table
-- Used by /app/feedback/page.tsx for user-submitted bug reports and feature requests

CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT,
  feedback_type TEXT CHECK (feedback_type IN ('bug', 'feature', 'general', 'help')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  email TEXT,
  user_nickname TEXT,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved', 'wont_fix')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_type ON feedback(feedback_type);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can submit feedback" ON feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can view own feedback" ON feedback
  FOR SELECT
  USING (user_id = auth.uid()::text);
