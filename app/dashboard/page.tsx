'use client';

import { useState, useEffect } from 'react';
import { WeekSelector } from '@/components/week-selector';
import { PeriodSelector, type Period } from '@/components/period-selector';
import { CategoryFilter } from '@/components/category-filter';
import { NicknameSelector } from '@/components/nickname-selector';
import { AvatarSelector } from '@/components/avatar-selector';
import { Navigation } from '@/components/navigation';
import { createClient } from '@/lib/supabase/client';
import { brandGradientLight } from '@/lib/theme';
import Link from 'next/link';

type Category = 'vocabulary' | 'roots' | 'literary' | 'all';

type OnboardingStep = 'nickname' | 'avatar' | 'complete';

export default function Dashboard() {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedPeriod, setSelectedPeriod] = useState<Period['id']>('week');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [completedWeeks, setCompletedWeeks] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>('complete');
  const [currentStreak, setCurrentStreak] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch user's last studied week, nickname, avatar, and streak
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('last_studied_week, nickname, avatar, current_streak')
        .eq('google_user_id', user.id)
        .single();

      // If user doesn't exist, create them
      if (userError && userError.code === 'PGRST116') {
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            google_user_id: user.id,
            last_studied_week: 1,
            level: 1,
            total_points: 0,
            current_streak: 0,
            longest_streak: 0,
            leaderboard_opt_in: true,
          });

        if (!insertError) {
          // Trigger onboarding for new user
          setOnboardingStep('nickname');
        }
      } else if (userData) {
        if (userData.last_studied_week) {
          setSelectedWeek(userData.last_studied_week);
        }

        setCurrentStreak(userData.current_streak || 0);

        // Check if user needs onboarding
        if (!userData.nickname) {
          setOnboardingStep('nickname');
        } else if (!userData.avatar) {
          setOnboardingStep('avatar');
        } else {
          setOnboardingStep('complete');
        }
      }

      // Fetch completed weeks (weeks with any progress)
      // Get the user's internal ID from the users table
      const { data: userDataForProgress } = await supabase
        .from('users')
        .select('id')
        .eq('google_user_id', user.id)
        .single();

      if (userDataForProgress) {
        const { data: progressData } = await supabase
          .from('user_progress')
          .select('content_item_id')
          .eq('user_id', userDataForProgress.id);

        if (progressData) {
          // Extract unique weeks from content_item_ids
          const weeks = new Set<number>();
          progressData.forEach(item => {
            const match = item.content_item_id.match(/_w(\d+)_/);
            if (match) {
              weeks.add(parseInt(match[1]));
            }
          });
          setCompletedWeeks(Array.from(weeks));
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleWeekChange(week: number) {
    setSelectedWeek(week);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      await supabase
        .from('users')
        .update({ last_studied_week: week })
        .eq('google_user_id', user.id);
    } catch (error) {
      console.error('Error updating week:', error);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">LexiLab</h1>
            <p className="text-gray-600">AP English 12 Vocabulary Mastery</p>
          </div>
          {currentStreak > 0 && (
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-300">
              <div className="flex items-center gap-3">
                <span className="text-4xl">🔥</span>
                <div>
                  <p className="text-sm text-gray-600">Current Streak</p>
                  <p className="text-3xl font-bold text-orange-600">{currentStreak} days</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Study Period
              </label>
              <PeriodSelector
                selectedPeriod={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
              />
            </div>

            {selectedPeriod === 'week' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Week
                </label>
                <WeekSelector
                  selectedWeek={selectedWeek}
                  onWeekChange={handleWeekChange}
                  completedWeeks={completedWeeks}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <CategoryFilter
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />
            </div>
          </div>
        </div>

        {/* Study Modes */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {selectedPeriod === 'week'
              ? `Week ${selectedWeek}`
              : selectedPeriod === '1st-nine-weeks' ? '1st Nine Weeks (Weeks 1-9)'
              : selectedPeriod === '2nd-nine-weeks' ? '2nd Nine Weeks (Weeks 10-18)'
              : selectedPeriod === '3rd-nine-weeks' ? '3rd Nine Weeks (Weeks 19-26)'
              : '4th Nine Weeks (Weeks 27-36)'} - {selectedCategory === 'all' ? 'All Categories' : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
          </h2>
          <p className="text-gray-600 mb-6">Choose a study mode to begin:</p>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Flashcards */}
            <Link
              href={`/study/flashcards?week=${selectedWeek}&period=${selectedPeriod}&category=${selectedCategory}`}
              className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all group"
            >
              <div className="text-4xl mb-3">📚</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                Flashcards
              </h3>
              <p className="text-sm text-gray-600">
                Learn with interactive flashcards. Swipe to mark as known or review.
              </p>
            </Link>

            {/* Quiz Mode */}
            <Link
              href={`/study/quiz?week=${selectedWeek}&period=${selectedPeriod}&category=${selectedCategory}`}
              className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200 hover:border-green-400 transition-all group"
            >
              <div className="text-4xl mb-3">🎯</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                Quiz Mode
              </h3>
              <p className="text-sm text-gray-600">
                {selectedPeriod === 'week'
                  ? 'Test your knowledge with multiple choice questions.'
                  : 'Test your knowledge with 40 randomly selected questions.'}
              </p>
            </Link>

            {/* Matching Game */}
            <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-gray-200 opacity-50 cursor-not-allowed">
              <div className="text-4xl mb-3">🎮</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Matching Game
              </h3>
              <p className="text-sm text-gray-600">
                Coming soon: Match words with their definitions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Modals */}
      {onboardingStep === 'nickname' && (
        <NicknameSelector onComplete={() => setOnboardingStep('avatar')} />
      )}
      {onboardingStep === 'avatar' && (
        <AvatarSelector onComplete={() => setOnboardingStep('complete')} />
      )}
      </main>
    </>
  );
}
