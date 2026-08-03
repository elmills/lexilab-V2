'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { NicknameSelector } from '@/components/nickname-selector';
import { AvatarSelector } from '@/components/avatar-selector';
import { Navigation } from '@/components/navigation';
import Link from 'next/link';

interface UserProfile {
  nickname: string | null;
  avatar: string | null;
  level: number;
  total_points: number;
  current_streak: number;
  longest_streak: number;
  leaderboard_opt_in: boolean;
  spiral_review_enabled: boolean;
  spiral_review_percentage: number;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNicknameSelector, setShowNicknameSelector] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [canChangeNickname, setCanChangeNickname] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('users')
        .select('nickname, avatar, level, total_points, current_streak, longest_streak, leaderboard_opt_in, spiral_review_enabled, spiral_review_percentage, last_nickname_change')
        .eq('google_user_id', user.id)
        .single();

      if (error) {
        console.error('Error loading profile:', error);

        // If user record doesn't exist, create it
        if (error.code === 'PGRST116') {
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
            // Reload profile after creation
            await loadProfile();
            return;
          }
        }

        setLoading(false);
        return;
      }

      setProfile(data);

      // Check if user can change nickname (once per month)
      if (data.last_nickname_change) {
        const lastChange = new Date(data.last_nickname_change);
        const now = new Date();
        const daysSinceChange = (now.getTime() - lastChange.getTime()) / (1000 * 60 * 60 * 24);
        setCanChangeNickname(daysSinceChange >= 30);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleNicknameComplete(nickname: string) {
    setShowNicknameSelector(false);

    // Update last_nickname_change timestamp
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('users')
        .update({ last_nickname_change: new Date().toISOString() })
        .eq('google_user_id', user.id);
    }

    await loadProfile();
  }

  async function handleAvatarComplete(avatarUrl: string) {
    setShowAvatarSelector(false);
    await loadProfile();
  }

  async function toggleLeaderboardVisibility() {
    if (!profile) return;

    const newValue = !profile.leaderboard_opt_in;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('users')
        .update({ leaderboard_opt_in: newValue })
        .eq('google_user_id', user.id);

      if (!error) {
        setProfile({ ...profile, leaderboard_opt_in: newValue });
      }
    } catch (error) {
      console.error('Error updating leaderboard visibility:', error);
    }
  }

  async function toggleSpiralReview() {
    if (!profile) return;

    const newValue = !profile.spiral_review_enabled;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('users')
        .update({ spiral_review_enabled: newValue })
        .eq('google_user_id', user.id);

      if (!error) {
        setProfile({ ...profile, spiral_review_enabled: newValue });
      }
    } catch (error) {
      console.error('Error updating spiral review setting:', error);
    }
  }

  async function updateSpiralPercentage(percentage: number) {
    if (!profile) return;

    // Validate percentage is between 0 and 100
    const validPercentage = Math.max(0, Math.min(100, percentage));

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('users')
        .update({ spiral_review_percentage: validPercentage })
        .eq('google_user_id', user.id);

      if (!error) {
        setProfile({ ...profile, spiral_review_percentage: validPercentage });
      }
    } catch (error) {
      console.error('Error updating spiral review percentage:', error);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Please log in to view your profile</div>
      </div>
    );
  }

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Your Profile</h1>
            <p className="text-gray-600">Manage your account and preferences</p>
          </div>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex items-start gap-6 mb-8">
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center text-6xl border-4 border-blue-200">
                {profile.avatar || '👤'}
              </div>
              <button
                onClick={() => setShowAvatarSelector(true)}
                className="absolute -bottom-2 -right-2 px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full shadow-lg hover:bg-blue-700 transition-colors"
              >
                Change
              </button>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-gray-900">
                  {profile.nickname || 'Anonymous'}
                </h2>
                <button
                  onClick={() => canChangeNickname && setShowNicknameSelector(true)}
                  disabled={!canChangeNickname}
                  className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                    canChangeNickname
                      ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                  title={canChangeNickname ? 'Change nickname' : 'You can change your nickname once per month'}
                >
                  {canChangeNickname ? 'Change' : 'Locked'}
                </button>
              </div>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center gap-2">
                  <span className="text-2xl">🎓</span>
                  <span className="font-medium">Level {profile.level}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-2xl">⭐</span>
                  <span className="font-medium">{profile.total_points} XP</span>
                </span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border-2 border-orange-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl">🔥</span>
                <div>
                  <p className="text-sm text-gray-600">Current Streak</p>
                  <p className="text-3xl font-bold text-gray-900">{profile.current_streak} days</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-6 border-2 border-yellow-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl">🏆</span>
                <div>
                  <p className="text-sm text-gray-600">Longest Streak</p>
                  <p className="text-3xl font-bold text-gray-900">{profile.longest_streak} days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200 space-y-6">
            {/* Leaderboard Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Leaderboard Visibility</h3>
                <p className="text-sm text-gray-600">
                  Choose whether your profile appears on the class leaderboard
                </p>
              </div>
              <button
                onClick={toggleLeaderboardVisibility}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                  profile.leaderboard_opt_in ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    profile.leaderboard_opt_in ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Spiral Review Toggle */}
            <div className="pt-6 border-t border-gray-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Spiral Review</h3>
                  <p className="text-sm text-gray-600">
                    Include questions from previous weeks in quizzes
                  </p>
                </div>
                <button
                  onClick={toggleSpiralReview}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    profile.spiral_review_enabled ? 'bg-purple-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      profile.spiral_review_enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Percentage Control (only shown when spiral review is enabled) */}
              {profile.spiral_review_enabled && (
                <div className="pl-4 border-l-4 border-purple-200">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Spiral Review Percentage
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={profile.spiral_review_percentage}
                      onChange={(e) => updateSpiralPercentage(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={profile.spiral_review_percentage}
                        onChange={(e) => updateSpiralPercentage(parseInt(e.target.value))}
                        className="w-16 px-2 py-1 text-center border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                      <span className="text-sm font-medium text-gray-700">%</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {profile.spiral_review_percentage === 0
                      ? 'No spiral review questions'
                      : `About ${profile.spiral_review_percentage}% of quiz questions from previous weeks`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        {!canChangeNickname && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-800">
              💡 You can change your nickname once per month. Check back later!
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      {showNicknameSelector && (
        <NicknameSelector onComplete={handleNicknameComplete} />
      )}
      {showAvatarSelector && (
        <AvatarSelector
          onComplete={handleAvatarComplete}
          initialAvatar={profile.avatar || undefined}
        />
      )}
      </main>
    </>
  );
}
