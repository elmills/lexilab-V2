'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navigation } from '@/components/navigation';
import Link from 'next/link';

interface LeaderboardEntry {
  google_user_id: string;
  nickname: string;
  avatar: string;
  total_points: number;
  weekly_points: number;
  level: number;
  current_streak: number;
}

export default function LeaderboardPage() {
  const [allTimeLeaders, setAllTimeLeaders] = useState<LeaderboardEntry[]>([]);
  const [weeklyLeaders, setWeeklyLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'weekly' | 'alltime'>('weekly');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    loadLeaderboards();
  }, []);

  async function loadLeaderboards() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }

      // Load weekly leaderboard (top 10 by weekly_points)
      const { data: weeklyData } = await supabase
        .from('users')
        .select('google_user_id, nickname, avatar, total_points, weekly_points, level, current_streak')
        .eq('leaderboard_opt_in', true)
        .order('weekly_points', { ascending: false })
        .limit(10);

      if (weeklyData) {
        setWeeklyLeaders(weeklyData);
      }

      // Load all-time leaderboard (top 50 by total_points)
      const { data: allTimeData } = await supabase
        .from('users')
        .select('google_user_id, nickname, avatar, total_points, weekly_points, level, current_streak')
        .eq('leaderboard_opt_in', true)
        .order('total_points', { ascending: false })
        .limit(50);

      if (allTimeData) {
        setAllTimeLeaders(allTimeData);
      }
    } catch (error) {
      console.error('Error loading leaderboards:', error);
    } finally {
      setLoading(false);
    }
  }

  function getRankMedal(rank: number): string {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading leaderboard...</div>
      </div>
    );
  }

  const displayLeaders = activeTab === 'weekly' ? weeklyLeaders : allTimeLeaders;

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Leaderboard</h1>
              <p className="text-gray-600">See how you rank against your classmates</p>
            </div>
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
            >
              Back to Dashboard
            </Link>
          </div>

          {/* Tab Selector */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setActiveTab('weekly')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'weekly'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setActiveTab('alltime')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'alltime'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200'
              }`}
            >
              All-Time
            </button>
          </div>

          {/* Leaderboard */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-100 to-purple-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Rank</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Student</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Level</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      {activeTab === 'weekly' ? 'Weekly Points' : 'Total Points'}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Streak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {displayLeaders.map((leader, index) => {
                    const rank = index + 1;
                    const isCurrentUser = leader.google_user_id === currentUserId;

                    return (
                      <tr
                        key={leader.google_user_id}
                        className={`${
                          isCurrentUser ? 'bg-blue-50 border-l-4 border-blue-600' : 'hover:bg-gray-50'
                        } transition-colors`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{getRankMedal(rank)}</span>
                            <span className="text-lg font-bold text-gray-900">#{rank}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center text-2xl border-2 border-blue-200">
                              {leader.avatar || '👤'}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {leader.nickname || 'Anonymous'}
                                {isCurrentUser && (
                                  <span className="ml-2 px-2 py-1 text-xs bg-blue-600 text-white rounded-full">
                                    You
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🎓</span>
                            <span className="font-bold text-blue-600">{leader.level}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">⭐</span>
                            <span className="font-bold text-purple-600">
                              {activeTab === 'weekly' ? leader.weekly_points : leader.total_points}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🔥</span>
                            <span className="font-bold text-orange-600">{leader.current_streak}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {displayLeaders.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No students on the leaderboard yet!</p>
                <p className="text-gray-400 mt-2">Be the first to start studying and climb the ranks.</p>
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              💡 <strong>How it works:</strong> The weekly leaderboard resets every Monday. The all-time leaderboard
              tracks total points earned since you joined. Only students who opted in to leaderboard visibility are shown.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
