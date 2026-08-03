-- Function: Update user streak on daily login
-- This function is called when a user logs in to update their streak
CREATE OR REPLACE FUNCTION update_user_streak(user_google_id TEXT)
RETURNS void AS $$
DECLARE
  last_goal_completion TIMESTAMP WITH TIME ZONE;
  current_streak_val INTEGER;
  longest_streak_val INTEGER;
BEGIN
  -- Get current streak values and last goal completion
  SELECT
    last_goal_completion,
    current_streak,
    longest_streak
  INTO
    last_goal_completion,
    current_streak_val,
    longest_streak_val
  FROM users
  WHERE google_user_id = user_google_id;

  -- If no last goal completion, this is first time
  IF last_goal_completion IS NULL THEN
    UPDATE users
    SET last_login_at = NOW()
    WHERE google_user_id = user_google_id;
    RETURN;
  END IF;

  -- Check if last completion was yesterday (within 24-48 hours)
  IF last_goal_completion >= (NOW() - INTERVAL '48 hours') AND
     last_goal_completion < (NOW() - INTERVAL '24 hours') THEN
    -- Continue streak
    UPDATE users
    SET
      current_streak = current_streak + 1,
      longest_streak = GREATEST(longest_streak, current_streak + 1),
      last_login_at = NOW()
    WHERE google_user_id = user_google_id;

  -- Check if last completion was more than 48 hours ago
  ELSIF last_goal_completion < (NOW() - INTERVAL '48 hours') THEN
    -- Reset streak
    UPDATE users
    SET
      current_streak = 0,
      last_login_at = NOW()
    WHERE google_user_id = user_google_id;

  -- Otherwise (within last 24 hours), just update login time
  ELSE
    UPDATE users
    SET last_login_at = NOW()
    WHERE google_user_id = user_google_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Add comment
COMMENT ON FUNCTION update_user_streak IS 'Updates user streak on login: increments if yesterday, resets if >48hrs, maintains if today';
