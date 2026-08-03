-- Migration: Add distractors table and spiral review columns to users
-- These were added post-v1.0.0 but never formally migrated

-- ============================================================================
-- TABLE: distractors
-- Purpose: Pre-generated wrong answer options for quiz multiple choice questions
-- ============================================================================

CREATE TABLE IF NOT EXISTS distractors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_item_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL CHECK (question_type IN ('definition', 'synonym', 'antonym', 'derivative', 'example')),
  distractor_text TEXT NOT NULL,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_distractors_content_item ON distractors(content_item_id);
CREATE INDEX IF NOT EXISTS idx_distractors_content_type ON distractors(content_item_id, question_type);

COMMENT ON TABLE distractors IS 'Pre-generated wrong answer options for quiz questions, keyed to content_items';
COMMENT ON COLUMN distractors.question_type IS 'Type of question this distractor is used for: definition, synonym, antonym, derivative, or example';

-- Enable RLS
ALTER TABLE distractors ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read distractors (public content like content_items)
CREATE POLICY "Anyone can view distractors" ON distractors
  FOR SELECT
  USING (true);

-- ============================================================================
-- COLUMNS: spiral_review_enabled, spiral_review_percentage on users
-- Purpose: User preference for spiral review in quiz mode
-- ============================================================================

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS spiral_review_enabled BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS spiral_review_percentage INTEGER DEFAULT 10
    CHECK (spiral_review_percentage >= 0 AND spiral_review_percentage <= 100);

COMMENT ON COLUMN users.spiral_review_enabled IS 'Whether spiral review (questions from prior weeks) is active for this user';
COMMENT ON COLUMN users.spiral_review_percentage IS 'Percentage of quiz questions drawn from prior weeks (0-100, default 10)';
