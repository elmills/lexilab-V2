-- LexiLab Database Schema for Supabase (PostgreSQL)
-- Version: 1.0.0
-- Last Updated: 2025-10-06

-- ============================================================================
-- TABLE: users
-- Purpose: Store minimal user information (privacy-first approach)
-- ============================================================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  google_user_id TEXT UNIQUE NOT NULL, -- From Google OAuth, never displayed to users
  nickname TEXT UNIQUE, -- Optional, max 30 chars, auto-generated if null
  avatar TEXT, -- Reference to predefined avatar (e.g., 'avatar_cat_blue')
  last_studied_week INTEGER DEFAULT 1 CHECK (last_studied_week >= 1 AND last_studied_week <= 36),
  total_points INTEGER DEFAULT 0 CHECK (total_points >= 0),
  weekly_points INTEGER DEFAULT 0 CHECK (weekly_points >= 0), -- Resets every Monday
  level INTEGER DEFAULT 1 CHECK (level >= 1 AND level <= 6),
  current_streak INTEGER DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INTEGER DEFAULT 0 CHECK (longest_streak >= 0),
  daily_goal INTEGER DEFAULT 25 CHECK (daily_goal > 0),
  leaderboard_opt_in BOOLEAN DEFAULT true,
  dark_mode BOOLEAN DEFAULT false,
  audio_enabled BOOLEAN DEFAULT true,
  last_nickname_change TIMESTAMP WITH TIME ZONE, -- Track for monthly limit
  last_goal_completion TIMESTAMP WITH TIME ZONE, -- Track for streak
  spiral_review_enabled BOOLEAN DEFAULT true, -- Whether spiral review is active for this user
  spiral_review_percentage INTEGER DEFAULT 10 CHECK (spiral_review_percentage >= 0 AND spiral_review_percentage <= 100), -- % of quiz questions from prior weeks
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_users_google_user_id ON users(google_user_id);
CREATE INDEX idx_users_nickname ON users(nickname);
CREATE INDEX idx_users_total_points ON users(total_points DESC); -- For all-time leaderboard
CREATE INDEX idx_users_weekly_points ON users(weekly_points DESC); -- For weekly leaderboard
CREATE INDEX idx_users_leaderboard ON users(leaderboard_opt_in, weekly_points DESC); -- Optimized leaderboard query

-- Comments
COMMENT ON TABLE users IS 'User accounts with minimal PII storage for privacy compliance';
COMMENT ON COLUMN users.google_user_id IS 'Unique identifier from Google OAuth - never display to users';
COMMENT ON COLUMN users.nickname IS 'User-chosen or auto-generated nickname (max 30 chars, unique)';
COMMENT ON COLUMN users.last_studied_week IS 'Remember which week user last studied (1-36)';
COMMENT ON COLUMN users.leaderboard_opt_in IS 'User consent to appear on leaderboard (default true)';

-- ============================================================================
-- TABLE: content_items
-- Purpose: Store all vocabulary, roots, and literary terms from CSV files
-- ============================================================================

CREATE TABLE content_items (
  id TEXT PRIMARY KEY, -- e.g., 'vocab_w1_1', 'root_w5_3', 'lit_w12_2'
  week INTEGER NOT NULL CHECK (week >= 1 AND week <= 36),
  category TEXT NOT NULL CHECK (category IN ('vocabulary', 'roots', 'literary')),
  word TEXT NOT NULL, -- Main word/term/root
  definition TEXT, -- For roots and literary terms
  synonyms TEXT, -- For vocabulary (comma-separated or JSON array)
  antonyms TEXT, -- For vocabulary (comma-separated or JSON array)
  derivatives TEXT, -- For roots (comma-separated list of derivative words)
  example TEXT, -- For literary terms (example sentence from literature)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_content_week ON content_items(week);
CREATE INDEX idx_content_category ON content_items(category);
CREATE INDEX idx_content_week_category ON content_items(week, category); -- Combined for common queries
CREATE INDEX idx_content_word ON content_items(word); -- For search functionality

-- Comments
COMMENT ON TABLE content_items IS 'All vocabulary, roots, and literary terms (537 total items)';
COMMENT ON COLUMN content_items.id IS 'Unique identifier format: category_wWeek_Index (e.g., vocab_w1_1)';
COMMENT ON COLUMN content_items.category IS 'One of: vocabulary, roots, literary';
COMMENT ON COLUMN content_items.derivatives IS 'For roots: comma-separated list of words derived from root';

-- ============================================================================
-- TABLE: distractors
-- Purpose: Pre-generated wrong answer options for quiz multiple choice questions
-- ============================================================================

CREATE TABLE distractors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_item_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL CHECK (question_type IN ('definition', 'synonym', 'antonym', 'derivative', 'example')),
  distractor_text TEXT NOT NULL,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_distractors_content_item ON distractors(content_item_id);
CREATE INDEX idx_distractors_content_type ON distractors(content_item_id, question_type);

-- Comments
COMMENT ON TABLE distractors IS 'Pre-generated wrong answer options for quiz questions, keyed to content_items';
COMMENT ON COLUMN distractors.question_type IS 'Type of question this distractor is used for: definition, synonym, antonym, derivative, or example';

-- ============================================================================
-- TABLE: user_progress
-- Purpose: Track individual word mastery for each user (spaced repetition data)
-- ============================================================================

CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_item_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  attempts INTEGER DEFAULT 0 CHECK (attempts >= 0),
  correct INTEGER DEFAULT 0 CHECK (correct >= 0),
  incorrect INTEGER DEFAULT 0 CHECK (incorrect >= 0),
  mastery_level TEXT DEFAULT 'new' CHECK (mastery_level IN ('new', 'learning', 'developing', 'proficient', 'mastered')),
  last_reviewed_at TIMESTAMP WITH TIME ZONE,
  next_review_due TIMESTAMP WITH TIME ZONE, -- For spaced repetition algorithm
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, content_item_id) -- One progress row per user per word
);

-- Indexes for performance
CREATE INDEX idx_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_progress_content_item_id ON user_progress(content_item_id);
CREATE INDEX idx_progress_mastery_level ON user_progress(mastery_level);
CREATE INDEX idx_progress_next_review ON user_progress(next_review_due) WHERE next_review_due IS NOT NULL; -- For spaced repetition queries
CREATE INDEX idx_progress_user_mastery ON user_progress(user_id, mastery_level); -- For dashboard queries

-- Comments
COMMENT ON TABLE user_progress IS 'Tracks each user mastery of each vocabulary item';
COMMENT ON COLUMN user_progress.mastery_level IS 'Progression: new → learning → developing → proficient → mastered';
COMMENT ON COLUMN user_progress.next_review_due IS 'When this item should be reviewed next (spaced repetition)';

-- ============================================================================
-- TABLE: literary_names
-- Purpose: Pool of classic literature character names for auto-generated nicknames
-- ============================================================================

CREATE TABLE literary_names (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  source TEXT, -- e.g., 'To Kill a Mockingbird', 'The Great Gatsby'
  description TEXT, -- Brief character description for educational hover
  category TEXT CHECK (category IN ('american', 'british', 'shakespeare', 'mythology', 'modern')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(first_name, last_name)
);

-- Index for random selection
CREATE INDEX idx_literary_names_category ON literary_names(category);

-- Comments
COMMENT ON TABLE literary_names IS 'Pool of 200+ classic literature names for auto-generated nicknames';
COMMENT ON COLUMN literary_names.description IS 'Educational info shown on hover (e.g., "Lawyer who stands for justice")';

-- ============================================================================
-- TABLE: badges
-- Purpose: Define achievement badges (optional for post-MVP)
-- ============================================================================

CREATE TABLE badges (
  id TEXT PRIMARY KEY, -- e.g., 'week_warrior', 'perfect_week_5', 'speed_demon'
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT, -- SVG path, emoji, or icon reference
  category TEXT CHECK (category IN ('engagement', 'performance', 'category', 'social')),
  points_reward INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments
COMMENT ON TABLE badges IS 'Achievement badges users can earn (post-MVP feature)';

-- ============================================================================
-- TABLE: user_badges
-- Purpose: Track which badges each user has earned
-- ============================================================================

CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, badge_id) -- Users can earn each badge only once
);

-- Index for querying user's badges
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);

-- Comments
COMMENT ON TABLE user_badges IS 'Junction table: which users have earned which badges';

-- ============================================================================
-- TABLE: study_sessions (Optional - for analytics)
-- Purpose: Track study sessions for analytics and progress reports
-- ============================================================================

CREATE TABLE study_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week INTEGER CHECK (week >= 1 AND week <= 36),
  category TEXT CHECK (category IN ('vocabulary', 'roots', 'literary', 'mixed')),
  study_mode TEXT CHECK (study_mode IN ('flashcard', 'multiple_choice', 'true_false', 'mixed')),
  questions_answered INTEGER DEFAULT 0 CHECK (questions_answered >= 0),
  questions_correct INTEGER DEFAULT 0 CHECK (questions_correct >= 0),
  points_earned INTEGER DEFAULT 0,
  duration_seconds INTEGER, -- Session length in seconds
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_study_sessions_user_id ON study_sessions(user_id);
CREATE INDEX idx_study_sessions_started_at ON study_sessions(started_at DESC);

-- Comments
COMMENT ON TABLE study_sessions IS 'Track study sessions for analytics (optional for MVP)';

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- Purpose: Protect user data - users can only access their own data
-- ============================================================================

-- Enable RLS on all user-specific tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT
  USING (auth.uid()::text = google_user_id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (auth.uid()::text = google_user_id);

-- Policy: Users can insert their own profile (first login)
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid()::text = google_user_id);

-- Policy: Users can view their own progress
CREATE POLICY "Users can view own progress" ON user_progress
  FOR SELECT
  USING (
    user_id IN (SELECT id FROM users WHERE google_user_id = auth.uid()::text)
  );

-- Policy: Users can insert/update their own progress
CREATE POLICY "Users can modify own progress" ON user_progress
  FOR ALL
  USING (
    user_id IN (SELECT id FROM users WHERE google_user_id = auth.uid()::text)
  );

-- Policy: Users can view their own badges
CREATE POLICY "Users can view own badges" ON user_badges
  FOR SELECT
  USING (
    user_id IN (SELECT id FROM users WHERE google_user_id = auth.uid()::text)
  );

-- Policy: Users can view their own study sessions
CREATE POLICY "Users can view own sessions" ON study_sessions
  FOR SELECT
  USING (
    user_id IN (SELECT id FROM users WHERE google_user_id = auth.uid()::text)
  );

-- Policy: Users can insert their own study sessions
CREATE POLICY "Users can insert own sessions" ON study_sessions
  FOR INSERT
  WITH CHECK (
    user_id IN (SELECT id FROM users WHERE google_user_id = auth.uid()::text)
  );

-- Policy: Everyone can read content_items (public data)
CREATE POLICY "Anyone can view content" ON content_items
  FOR SELECT
  USING (true);

-- Policy: Everyone can read distractors (public content)
ALTER TABLE distractors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view distractors" ON distractors
  FOR SELECT
  USING (true);

-- Policy: Everyone can read literary_names (for nickname generation)
CREATE POLICY "Anyone can view literary names" ON literary_names
  FOR SELECT
  USING (true);

-- Policy: Everyone can read badges definitions
CREATE POLICY "Anyone can view badges" ON badges
  FOR SELECT
  USING (true);

-- Policy: Public leaderboard access (only opted-in users)
-- Note: This allows anyone to read users table, but only for leaderboard purposes
CREATE POLICY "Anyone can view leaderboard" ON users
  FOR SELECT
  USING (leaderboard_opt_in = true);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- Purpose: Automate common tasks (update timestamps, calculate mastery, etc.)
-- ============================================================================

-- Function: Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Auto-update updated_at on user_progress
CREATE TRIGGER update_user_progress_updated_at
  BEFORE UPDATE ON user_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function: Calculate mastery level based on accuracy
CREATE OR REPLACE FUNCTION calculate_mastery_level(
  p_correct INTEGER,
  p_incorrect INTEGER,
  p_attempts INTEGER
)
RETURNS TEXT AS $$
DECLARE
  accuracy FLOAT;
BEGIN
  IF p_attempts = 0 THEN
    RETURN 'new';
  END IF;
  
  accuracy := p_correct::FLOAT / p_attempts::FLOAT;
  
  IF accuracy < 0.50 THEN
    RETURN 'learning';
  ELSIF accuracy < 0.75 THEN
    RETURN 'developing';
  ELSIF accuracy < 0.90 THEN
    RETURN 'proficient';
  ELSE
    RETURN 'mastered';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate user level from total points
CREATE OR REPLACE FUNCTION calculate_level(p_points INTEGER)
RETURNS INTEGER AS $$
BEGIN
  IF p_points <= 500 THEN
    RETURN 1; -- Novice
  ELSIF p_points <= 1500 THEN
    RETURN 2; -- Apprentice
  ELSIF p_points <= 3500 THEN
    RETURN 3; -- Scholar
  ELSIF p_points <= 7500 THEN
    RETURN 4; -- Expert
  ELSIF p_points <= 15000 THEN
    RETURN 5; -- Master
  ELSE
    RETURN 6; -- Virtuoso
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function: Reset weekly points (run via cron every Monday)
CREATE OR REPLACE FUNCTION reset_weekly_points()
RETURNS void AS $$
BEGIN
  UPDATE users SET weekly_points = 0;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SEED DATA: Literary Names
-- Purpose: Populate literary_names table with character names
-- ============================================================================

INSERT INTO literary_names (first_name, last_name, source, description, category) VALUES
-- American Classics
('Atticus', 'Finch', 'To Kill a Mockingbird', 'Lawyer who stands for justice', 'american'),
('Scout', 'Finch', 'To Kill a Mockingbird', 'Young girl learning about prejudice', 'american'),
('Jay', 'Gatsby', 'The Great Gatsby', 'Mysterious millionaire chasing a dream', 'american'),
('Daisy', 'Buchanan', 'The Great Gatsby', 'Object of Gatsby affection', 'american'),
('Nick', 'Carraway', 'The Great Gatsby', 'Narrator observing the Jazz Age', 'american'),
('Holden', 'Caulfield', 'The Catcher in the Rye', 'Teenage rebel questioning society', 'american'),
('Huckleberry', 'Finn', 'Adventures of Huckleberry Finn', 'Free-spirited boy on Mississippi', 'american'),
('Tom', 'Sawyer', 'The Adventures of Tom Sawyer', 'Mischievous boy in Missouri', 'american'),
('Santiago', 'Fisherman', 'The Old Man and the Sea', 'Aging fisherman battling marlin', 'american'),

-- British Classics
('Elizabeth', 'Bennet', 'Pride and Prejudice', 'Independent woman ahead of her time', 'british'),
('Fitzwilliam', 'Darcy', 'Pride and Prejudice', 'Proud aristocrat who learns humility', 'british'),
('Jane', 'Eyre', 'Jane Eyre', 'Governess who demands equality', 'british'),
('Edward', 'Rochester', 'Jane Eyre', 'Brooding master of Thornfield', 'british'),
('Pip', 'Pirrip', 'Great Expectations', 'Orphan with great expectations', 'british'),
('Estella', 'Havisham', 'Great Expectations', 'Beautiful but cold-hearted', 'british'),
('Oliver', 'Twist', 'Oliver Twist', 'Orphan asking for more', 'british'),
('Ebenezer', 'Scrooge', 'A Christmas Carol', 'Miser transformed by ghosts', 'british'),

-- Shakespeare
('Hamlet', 'Denmark', 'Hamlet', 'Prince seeking revenge', 'shakespeare'),
('Ophelia', 'Polonius', 'Hamlet', 'Tragic maiden driven mad', 'shakespeare'),
('Romeo', 'Montague', 'Romeo and Juliet', 'Star-crossed lover', 'shakespeare'),
('Juliet', 'Capulet', 'Romeo and Juliet', 'Young woman who defies family', 'shakespeare'),
('Macbeth', 'Scotland', 'Macbeth', 'Ambitious thane consumed by guilt', 'shakespeare'),
('Portia', 'Bassanio', 'The Merchant of Venice', 'Clever woman who saves Antonio', 'shakespeare'),
('Prospero', 'Milan', 'The Tempest', 'Sorcerer seeking justice', 'shakespeare'),
('Ariel', 'Spirit', 'The Tempest', 'Airy spirit serving Prospero', 'shakespeare'),

-- Mythology & Epic
('Odysseus', 'Ithaca', 'The Odyssey', 'Hero on long journey home', 'mythology'),
('Penelope', 'Ithaca', 'The Odyssey', 'Faithful wife waiting years', 'mythology'),
('Achilles', 'Peleus', 'The Iliad', 'Greatest Greek warrior', 'mythology'),
('Hector', 'Troy', 'The Iliad', 'Noble Trojan prince', 'mythology'),
('Beowulf', 'Geatland', 'Beowulf', 'Hero who slays Grendel', 'mythology'),
('Athena', 'Zeus', 'Greek Mythology', 'Goddess of wisdom', 'mythology'),

-- Modern Classics
('Winston', 'Smith', '1984', 'Man rebelling against Big Brother', 'modern'),
('Katniss', 'Everdeen', 'The Hunger Games', 'Girl who volunteers for sister', 'modern'),
('Harry', 'Potter', 'Harry Potter', 'Boy wizard who lived', 'modern'),
('Hermione', 'Granger', 'Harry Potter', 'Brilliant witch and loyal friend', 'modern'),
('Frodo', 'Baggins', 'The Lord of the Rings', 'Hobbit bearing the Ring', 'modern'),
('Gandalf', 'Grey', 'The Lord of the Rings', 'Wizard guiding Fellowship', 'modern'),
('Bilbo', 'Baggins', 'The Hobbit', 'Reluctant adventurer', 'modern')

-- Note: Add more names to reach 100+ for variety
ON CONFLICT (first_name, last_name) DO NOTHING;

-- ============================================================================
-- VIEWS (Optional - for convenience)
-- Purpose: Simplify common queries
-- ============================================================================

-- View: Weekly Leaderboard (top 10 opted-in users)
CREATE OR REPLACE VIEW weekly_leaderboard AS
SELECT 
  ROW_NUMBER() OVER (ORDER BY weekly_points DESC) AS rank,
  nickname,
  avatar,
  weekly_points,
  level
FROM users
WHERE leaderboard_opt_in = true
ORDER BY weekly_points DESC
LIMIT 10;

-- View: All-Time Leaderboard (top 50 opted-in users)
CREATE OR REPLACE VIEW alltime_leaderboard AS
SELECT 
  ROW_NUMBER() OVER (ORDER BY total_points DESC) AS rank,
  nickname,
  avatar,
  total_points,
  level
FROM users
WHERE leaderboard_opt_in = true
ORDER BY total_points DESC
LIMIT 50;

-- View: User Progress Summary
CREATE OR REPLACE VIEW user_progress_summary AS
SELECT 
  u.id AS user_id,
  u.nickname,
  COUNT(DISTINCT up.content_item_id) AS total_words_studied,
  COUNT(CASE WHEN up.mastery_level = 'mastered' THEN 1 END) AS words_mastered,
  COUNT(CASE WHEN up.mastery_level = 'proficient' THEN 1 END) AS words_proficient,
  COUNT(CASE WHEN up.mastery_level = 'developing' THEN 1 END) AS words_developing,
  COUNT(CASE WHEN up.mastery_level = 'learning' THEN 1 END) AS words_learning,
  COUNT(CASE WHEN up.mastery_level = 'new' THEN 1 END) AS words_new
FROM users u
LEFT JOIN user_progress up ON u.id = up.user_id
GROUP BY u.id, u.nickname;

-- ============================================================================
-- SAMPLE QUERIES FOR TESTING
-- Purpose: Verify schema works correctly
-- ============================================================================

-- Query 1: Get all vocabulary for Week 5
-- SELECT * FROM content_items WHERE week = 5 AND category = 'vocabulary';

-- Query 2: Get user's last studied week
-- SELECT last_studied_week FROM users WHERE google_user_id = '[user_google_id]';

-- Query 3: Get user's progress for Week 5 vocabulary
-- SELECT ci.word, up.mastery_level, up.correct, up.incorrect
-- FROM content_items ci
-- LEFT JOIN user_progress up ON ci.id = up.content_item_id AND up.user_id = '[user_uuid]'
-- WHERE ci.week = 5 AND ci.category = 'vocabulary';

-- Query 4: Get weekly leaderboard
-- SELECT * FROM weekly_leaderboard;

-- Query 5: Calculate user's level
-- SELECT nickname, total_points, calculate_level(total_points) AS level FROM users WHERE id = '[user_uuid]';

-- Query 6: Get random literary name for nickname
-- SELECT first_name || ' ' || last_name AS nickname 
-- FROM literary_names 
-- ORDER BY RANDOM() 
-- LIMIT 1;

-- Query 7: Spiral review - get 10% from previous weeks
-- SELECT * FROM content_items 
-- WHERE week < 10 AND category = 'vocabulary'
-- ORDER BY RANDOM()
-- LIMIT 2; -- 10% of 20 questions

-- ============================================================================
-- TABLE: feedback
-- Purpose: User-submitted bug reports, feature requests, and general feedback
-- ============================================================================

CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT, -- Google OAuth user ID (nullable for anonymous submissions)
  feedback_type TEXT CHECK (feedback_type IN ('bug', 'feature', 'general', 'help')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  email TEXT, -- Optional contact email
  user_nickname TEXT, -- Snapshot of nickname at time of submission
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved', 'wont_fix')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_feedback_user_id ON feedback(user_id);
CREATE INDEX idx_feedback_status ON feedback(status);
CREATE INDEX idx_feedback_type ON feedback(feedback_type);

-- Comments
COMMENT ON TABLE feedback IS 'User-submitted feedback, bug reports, and feature requests';
COMMENT ON COLUMN feedback.user_id IS 'Google OAuth user ID (auth.uid()), nullable for anonymous submissions';
COMMENT ON COLUMN feedback.status IS 'Admin review status: new → reviewed → resolved or wont_fix';

-- Enable RLS
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can submit feedback
CREATE POLICY "Authenticated users can submit feedback" ON feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Users can view their own feedback
CREATE POLICY "Users can view own feedback" ON feedback
  FOR SELECT
  USING (user_id = auth.uid()::text);

-- ============================================================================
-- MAINTENANCE SCRIPTS
-- ============================================================================

-- Reset weekly points (run every Monday via cron or Supabase Edge Function)
-- SELECT reset_weekly_points();

-- Schedule weekly reset with pg_cron (run once after restore):
-- SELECT cron.schedule('reset-weekly-points', '0 0 * * 1', 'SELECT reset_weekly_points();');

-- Backup table structures
-- pg_dump -U postgres -h [host] -d [database] -s > schema_backup.sql

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================

-- Schema version: 1.2.0
-- Total tables: 9 (users, content_items, distractors, user_progress, literary_names, badges, user_badges, study_sessions, feedback)
-- Total indexes: 20+
-- Total RLS policies: 16
-- Total functions: 4
-- Total views: 3