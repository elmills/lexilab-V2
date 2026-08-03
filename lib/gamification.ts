// Gamification utilities for points, levels, and streaks
import { SupabaseClient } from '@supabase/supabase-js';

export function calculateLevel(totalPoints: number): number {
  // Level progression based on total points
  // Level 1: 0-499 points
  // Level 2: 500-1,249 points
  // Level 3: 1,250-2,499 points
  // Level 4: 2,500-4,999 points
  // Level 5: 5,000-9,999 points
  // Level 6: 10,000+ points

  if (totalPoints < 500) return 1;
  if (totalPoints < 1250) return 2;
  if (totalPoints < 2500) return 3;
  if (totalPoints < 5000) return 4;
  if (totalPoints < 10000) return 5;
  return 6;
}

export function getPointsForNextLevel(totalPoints: number): number {
  const level = calculateLevel(totalPoints);

  const levelThresholds = [0, 500, 1250, 2500, 5000, 10000];

  if (level >= 6) return 0; // Max level reached

  return levelThresholds[level] - totalPoints;
}

export function getLevelProgress(totalPoints: number): number {
  const level = calculateLevel(totalPoints);

  const levelThresholds = [0, 500, 1250, 2500, 5000, 10000];

  if (level >= 6) return 100; // Max level reached

  const currentLevelStart = levelThresholds[level - 1];
  const nextLevelStart = levelThresholds[level];
  const levelRange = nextLevelStart - currentLevelStart;
  const pointsInLevel = totalPoints - currentLevelStart;

  return Math.round((pointsInLevel / levelRange) * 100);
}

export async function checkAndUpdateDailyGoal(
  googleUserId: string,
  supabase: SupabaseClient
): Promise<void> {
  try {
    // Get user's UUID, daily_goal, and last_goal_completion
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, daily_goal, last_goal_completion')
      .eq('google_user_id', googleUserId)
      .single();

    if (userError || !userData) {
      console.error('Error fetching user data for daily goal check:', userError);
      return;
    }

    const { id: userId, daily_goal, last_goal_completion } = userData;

    // Count unique cards reviewed today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { count, error: countError } = await supabase
      .from('user_progress')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('last_reviewed_at', todayStart.toISOString());

    if (countError) {
      console.error('Error counting daily progress:', countError);
      return;
    }

    const cardsStudiedToday = count || 0;

    // Check if daily goal is reached and hasn't been marked complete today
    const goalReached = cardsStudiedToday >= daily_goal;

    let shouldUpdateGoalCompletion = false;
    if (goalReached) {
      if (!last_goal_completion) {
        // First time ever completing goal
        shouldUpdateGoalCompletion = true;
      } else {
        // Check if last completion was before today
        const lastCompletionDate = new Date(last_goal_completion);
        lastCompletionDate.setHours(0, 0, 0, 0);
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);

        if (lastCompletionDate < todayDate) {
          shouldUpdateGoalCompletion = true;
        }
      }
    }

    if (shouldUpdateGoalCompletion) {
      // Get current streak data to calculate new values
      const { data: currentUserData, error: fetchError } = await supabase
        .from('users')
        .select('current_streak, longest_streak, last_goal_completion')
        .eq('google_user_id', googleUserId)
        .single();

      if (fetchError || !currentUserData) {
        console.error('Error fetching user streak data:', fetchError);
        return;
      }

      const { current_streak, longest_streak, last_goal_completion: lastCompletion } = currentUserData;
      let newCurrentStreak = current_streak || 0;
      let newLongestStreak = longest_streak || 0;

      // Calculate new streak based on last completion date
      if (!lastCompletion) {
        // First time completing goal - start streak at 1
        newCurrentStreak = 1;
        newLongestStreak = Math.max(newLongestStreak, 1);
      } else {
        // Use calendar day comparison instead of hours to handle edge cases
        // (e.g., completing at 11 PM yesterday and 10 AM today should count as consecutive)
        const lastCompletionDate = new Date(lastCompletion);
        lastCompletionDate.setHours(0, 0, 0, 0);
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);

        const daysDifference = Math.floor((todayDate.getTime() - lastCompletionDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDifference === 1) {
          // Last completion was exactly yesterday - continue streak
          newCurrentStreak = newCurrentStreak + 1;
          newLongestStreak = Math.max(newLongestStreak, newCurrentStreak);
        } else if (daysDifference > 1) {
          // Last completion was more than 1 day ago - reset streak
          newCurrentStreak = 1;
          newLongestStreak = Math.max(newLongestStreak, 1);
        }
        // If daysDifference === 0, this shouldn't happen due to outer check,
        // but if it does, keep streak unchanged
      }

      // Update last_goal_completion, current_streak, and longest_streak
      const { error: updateError } = await supabase
        .from('users')
        .update({
          last_goal_completion: new Date().toISOString(),
          current_streak: newCurrentStreak,
          longest_streak: newLongestStreak
        })
        .eq('google_user_id', googleUserId);

      if (updateError) {
        console.error('Error updating goal completion and streak:', updateError);
        return;
      }
    }
  } catch (error) {
    console.error('Error in checkAndUpdateDailyGoal:', error);
  }
}
