'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navigation } from '@/components/navigation';
import Link from 'next/link';

interface ProgressStats {
  totalWords: number;
  totalAttempts: number;
  overallAccuracy: number;
  masteryBreakdown: {
    new: number;
    learning: number;
    developing: number;
    proficient: number;
    mastered: number;
  };
  weeklyCompletion: {
    [week: number]: {
      total: number;
      completed: number;
      percentage: number;
    };
  };
  overallMastery: number;
}

export default function ProgressPage() {
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadProgressStats();
  }, []);

  async function loadProgressStats() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Get the user's internal ID from the users table
      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('google_user_id', user.id)
        .single();

      if (!userData) {
        console.error('User not found in users table');
        setLoading(false);
        return;
      }

      // Get all user progress
      const { data: progressData } = await supabase
        .from('user_progress')
        .select('content_item_id, mastery_level, attempts, correct, incorrect')
        .eq('user_id', userData.id);

      if (!progressData || progressData.length === 0) {
        setStats({
          totalWords: 0,
          totalAttempts: 0,
          overallAccuracy: 0,
          masteryBreakdown: {
            new: 0,
            learning: 0,
            developing: 0,
            proficient: 0,
            mastered: 0,
          },
          weeklyCompletion: {},
          overallMastery: 0,
        });
        setLoading(false);
        return;
      }

      // Calculate mastery breakdown and overall statistics
      const breakdown = {
        new: 0,
        learning: 0,
        developing: 0,
        proficient: 0,
        mastered: 0,
      };

      let totalAccuracySum = 0;
      let totalAttemptsSum = 0;
      let totalCorrectSum = 0;

      progressData.forEach(item => {
        const attempts = item.attempts || 0;
        const correct = item.correct || 0;

        // Calculate accuracy for this word
        const accuracy = attempts > 0 ? (correct / attempts) * 100 : 0;
        totalAccuracySum += accuracy;
        totalAttemptsSum += attempts;
        totalCorrectSum += correct;

        // Count mastery level categories
        const level = item.mastery_level;
        if (level === 'new') breakdown.new++;
        else if (level === 'learning') breakdown.learning++;
        else if (level === 'developing') breakdown.developing++;
        else if (level === 'proficient') breakdown.proficient++;
        else if (level === 'mastered') breakdown.mastered++;
      });

      // Calculate weekly completion
      const weeklyCompletion: ProgressStats['weeklyCompletion'] = {};

      // Get total content items per week
      const { data: allContent } = await supabase
        .from('content_items')
        .select('id, week');

      if (allContent) {
        const weekCounts: { [week: number]: number } = {};
        allContent.forEach(item => {
          weekCounts[item.week] = (weekCounts[item.week] || 0) + 1;
        });

        // Count UNIQUE completed items per week (avoid counting spiral review duplicates)
        const weekProgress: { [week: number]: Set<string> } = {};
        progressData.forEach(item => {
          const match = item.content_item_id.match(/_w(\d+)_/);
          if (match) {
            const week = parseInt(match[1]);
            if (!weekProgress[week]) {
              weekProgress[week] = new Set();
            }
            weekProgress[week].add(item.content_item_id);
          }
        });

        // Build weekly completion stats
        Object.keys(weekCounts).forEach(weekStr => {
          const week = parseInt(weekStr);
          const total = weekCounts[week];
          const completed = weekProgress[week]?.size || 0;
          weeklyCompletion[week] = {
            total,
            completed,
            percentage: Math.round((completed / total) * 100),
          };
        });
      }

      // Calculate overall mastery from average accuracy
      const overallMastery = progressData.length > 0
        ? Math.round(totalAccuracySum / progressData.length)
        : 0;

      // Calculate overall accuracy percentage
      const overallAccuracy = totalAttemptsSum > 0
        ? Math.round((totalCorrectSum / totalAttemptsSum) * 100)
        : 0;

      setStats({
        totalWords: progressData.length,
        totalAttempts: totalAttemptsSum,
        overallAccuracy,
        masteryBreakdown: breakdown,
        weeklyCompletion,
        overallMastery,
      });
    } catch (error) {
      console.error('Error loading progress:', error);
      // Set safe defaults in case of error
      setStats({
        totalWords: 0,
        totalAttempts: 0,
        overallAccuracy: 0,
        masteryBreakdown: {
          new: 0,
          learning: 0,
          developing: 0,
          proficient: 0,
          mastered: 0,
        },
        weeklyCompletion: {},
        overallMastery: 0,
      });
    } finally {
      setLoading(false);
    }
  }

  function getMasteryColor(mastery: number): string {
    if (mastery === 0) return 'bg-gray-200 text-gray-700';
    if (mastery < 40) return 'bg-red-100 text-red-700';
    if (mastery < 70) return 'bg-yellow-100 text-yellow-700';
    if (mastery < 90) return 'bg-blue-100 text-blue-700';
    return 'bg-green-100 text-green-700';
  }

  function getMasteryLabel(mastery: number): string {
    if (mastery === 0) return 'New';
    if (mastery < 40) return 'Learning';
    if (mastery < 70) return 'Developing';
    if (mastery < 90) return 'Proficient';
    return 'Mastered';
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading progress...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Please log in to view progress</div>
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
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Your Progress</h1>
              <p className="text-gray-600">Track your vocabulary mastery journey</p>
            </div>
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
            >
              Back to Dashboard
            </Link>
          </div>

          {/* Overall Stats */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-blue-200">
              <p className="text-sm text-gray-600 mb-1">Total Words Studied</p>
              <p className="text-4xl font-bold text-blue-600">{stats.totalWords}</p>
              <p className="text-xs text-gray-500 mt-1">{stats.totalAttempts} total attempts</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-purple-200">
              <p className="text-sm text-gray-600 mb-1">Overall Mastery</p>
              <p className="text-4xl font-bold text-purple-600">{stats.overallMastery}%</p>
              <p className="text-xs text-gray-500 mt-1">Average per word</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-indigo-200">
              <p className="text-sm text-gray-600 mb-1">Overall Accuracy</p>
              <p className="text-4xl font-bold text-indigo-600">{stats.overallAccuracy}%</p>
              <p className="text-xs text-gray-500 mt-1">Correct answers</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-green-200">
              <p className="text-sm text-gray-600 mb-1">Mastered Words</p>
              <p className="text-4xl font-bold text-green-600">{stats.masteryBreakdown.mastered}</p>
              <p className="text-xs text-gray-500 mt-1">90%+ mastery</p>
            </div>
          </div>

          {/* Mastery Breakdown */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Mastery Levels</h2>
            <div className="grid md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="bg-gray-200 rounded-lg p-4 mb-2">
                  <p className="text-3xl font-bold text-gray-700">{stats.masteryBreakdown.new}</p>
                </div>
                <p className="text-sm font-medium text-gray-600">New</p>
                <p className="text-xs text-gray-500">Not started</p>
              </div>
              <div className="text-center">
                <div className="bg-red-100 rounded-lg p-4 mb-2">
                  <p className="text-3xl font-bold text-red-700">{stats.masteryBreakdown.learning}</p>
                </div>
                <p className="text-sm font-medium text-gray-600">Learning</p>
                <p className="text-xs text-gray-500">&lt;40% mastery</p>
              </div>
              <div className="text-center">
                <div className="bg-yellow-100 rounded-lg p-4 mb-2">
                  <p className="text-3xl font-bold text-yellow-700">{stats.masteryBreakdown.developing}</p>
                </div>
                <p className="text-sm font-medium text-gray-600">Developing</p>
                <p className="text-xs text-gray-500">40-69% mastery</p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 rounded-lg p-4 mb-2">
                  <p className="text-3xl font-bold text-blue-700">{stats.masteryBreakdown.proficient}</p>
                </div>
                <p className="text-sm font-medium text-gray-600">Proficient</p>
                <p className="text-xs text-gray-500">70-89% mastery</p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 rounded-lg p-4 mb-2">
                  <p className="text-3xl font-bold text-green-700">{stats.masteryBreakdown.mastered}</p>
                </div>
                <p className="text-sm font-medium text-gray-600">Mastered</p>
                <p className="text-xs text-gray-500">90%+ mastery</p>
              </div>
            </div>
          </div>

          {/* Weekly Completion Grid */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Weekly Progress</h2>
            <div className="grid grid-cols-6 md:grid-cols-9 gap-3">
              {Array.from({ length: 36 }, (_, i) => i + 1).map(week => {
                const weekStats = stats.weeklyCompletion[week];
                const percentage = weekStats?.percentage || 0;
                const isStarted = percentage > 0;
                const isComplete = percentage === 100;

                return (
                  <div
                    key={week}
                    className={`
                      aspect-square rounded-lg flex flex-col items-center justify-center text-center p-2 border-2 transition-all
                      ${isComplete
                        ? 'bg-green-100 border-green-500'
                        : isStarted
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-gray-50 border-gray-200'
                      }
                    `}
                  >
                    <p className="text-sm font-bold text-gray-900">{week}</p>
                    <p className="text-xs text-gray-600 mt-1">{percentage}%</p>
                    {isComplete && <span className="text-lg mt-1">✓</span>}
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-50 border-2 border-gray-200 rounded"></div>
                <span>Not Started</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-50 border-2 border-blue-300 rounded"></div>
                <span>In Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded"></div>
                <span>Complete</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
