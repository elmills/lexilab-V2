'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Flashcard } from '@/components/flashcard';
import { Navigation } from '@/components/navigation';
import { checkAndUpdateDailyGoal } from '@/lib/gamification';
import { PERIODS, type Period } from '@/components/period-selector';
import Link from 'next/link';

type Category = 'vocabulary' | 'roots' | 'literary' | 'all';

interface ContentItem {
  id: string;
  word: string;
  definition?: string | null;
  category: 'vocabulary' | 'roots' | 'literary';
  synonyms?: string | null;
  antonyms?: string | null;
  derivatives?: string | null;
  example?: string | null;
  week: number;
}

export default function FlashcardsPage() {
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<Period['id']>('week');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [cards, setCards] = useState<ContentItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reviewedCards, setReviewedCards] = useState<Set<string>>(new Set());
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set());
  const supabase = createClient();

  useEffect(() => {
    loadFromUrlParams();
  }, []);

  useEffect(() => {
    if (selectedWeek !== null) {
      loadCards();
    }
  }, [selectedWeek, selectedPeriod, selectedCategory]);

  async function loadFromUrlParams() {
    try {
      // Get URL params
      const params = new URLSearchParams(window.location.search);
      const weekParam = params.get('week');
      const periodParam = params.get('period');
      const categoryParam = params.get('category');

      if (weekParam) {
        setSelectedWeek(parseInt(weekParam));
      } else {
        // Fallback to user's last studied week
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        const { data } = await supabase
          .from('users')
          .select('last_studied_week')
          .eq('google_user_id', user.id)
          .single();

        if (data?.last_studied_week) {
          setSelectedWeek(data.last_studied_week);
        } else {
          setSelectedWeek(1);
        }
      }

      if (periodParam && PERIODS.some(p => p.id === periodParam)) {
        setSelectedPeriod(periodParam as Period['id']);
      }

      if (categoryParam && (categoryParam === 'vocabulary' || categoryParam === 'roots' || categoryParam === 'literary' || categoryParam === 'all')) {
        setSelectedCategory(categoryParam as Category);
      }
    } catch (error) {
      console.error('Error loading params:', error);
      setSelectedWeek(1);
    }
  }

  async function loadCards() {
    setLoading(true);
    try {
      // Determine which weeks to load based on period
      let weeksToLoad: number[] = [];
      if (selectedPeriod === 'week') {
        weeksToLoad = [selectedWeek!];
      } else {
        const period = PERIODS.find(p => p.id === selectedPeriod);
        if (period) {
          weeksToLoad = period.weekRange;
        }
      }

      let query = supabase
        .from('content_items')
        .select('*')
        .in('week', weeksToLoad);

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query.order('id');

      if (error) {
        console.error('Error loading cards:', error);
        return;
      }

      // Randomize the order of flashcards using Fisher-Yates shuffle
      const shuffledData = data ? [...data] : [];
      for (let i = shuffledData.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledData[i], shuffledData[j]] = [shuffledData[j], shuffledData[i]];
      }

      setCards(shuffledData);
      setCurrentIndex(0);
      setReviewedCards(new Set());
      setKnownCards(new Set());
    } catch (error) {
      console.error('Error loading cards:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSwipeLeft() {
    const currentCard = cards[currentIndex];
    if (currentCard) {
      setReviewedCards(new Set([...reviewedCards, currentCard.id]));
      await saveProgress(currentCard.id, 'review');
    }
    nextCard();
  }

  async function handleSwipeRight() {
    const currentCard = cards[currentIndex];
    if (currentCard) {
      setKnownCards(new Set([...knownCards, currentCard.id]));
      await saveProgress(currentCard.id, 'known');
    }
    nextCard();
  }

  async function saveProgress(contentItemId: string, status: 'review' | 'known') {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get the user's internal ID from the users table
      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('google_user_id', user.id)
        .single();

      if (!userData) {
        console.error('User not found in users table');
        return;
      }

      const userId = userData.id;
      const mastery = status === 'known' ? 'mastered' : 'learning';
      const pointsEarned = status === 'known' ? 10 : 5; // 10 pts for known, 5 pts for review

      const { error } = await supabase
        .from('user_progress')
        .upsert({
          user_id: userId,
          content_item_id: contentItemId,
          mastery_level: mastery,
          attempts: 1,
          correct: status === 'known' ? 1 : 0,
          incorrect: status === 'known' ? 0 : 1,
          last_reviewed_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,content_item_id',
        });

      if (error) {
        console.error('Error saving progress:', error);
        return;
      }

      // Update user's total points and weekly points
      const { data: userPoints } = await supabase
        .from('users')
        .select('total_points, weekly_points')
        .eq('google_user_id', user.id)
        .single();

      const newTotalPoints = (userPoints?.total_points || 0) + pointsEarned;
      const newWeeklyPoints = (userPoints?.weekly_points || 0) + pointsEarned;

      await supabase
        .from('users')
        .update({
          total_points: newTotalPoints,
          weekly_points: newWeeklyPoints
        })
        .eq('google_user_id', user.id);

      // Check and update daily goal completion for streak tracking
      await checkAndUpdateDailyGoal(user.id, supabase);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  }

  function nextCard() {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }

  function previousCard() {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading flashcards...</div>
      </div>
    );
  }

  if (cards.length === 0) {
    const periodLabel = PERIODS.find(p => p.id === selectedPeriod)?.label || 'Week ' + selectedWeek;
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">No cards found for {periodLabel}</p>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const isComplete = currentIndex >= cards.length - 1 && (reviewedCards.has(currentCard?.id) || knownCards.has(currentCard?.id));

  // Get period label for display
  const periodLabel = selectedPeriod === 'week'
    ? `Week ${selectedWeek}`
    : PERIODS.find(p => p.id === selectedPeriod)?.label || 'Week ' + selectedWeek;

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-white p-6">
        <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Flashcards</h1>
            <p className="text-gray-600">{periodLabel} - {selectedCategory === 'all' ? 'All Categories' : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}</p>
          </div>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Progress Indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Progress: {currentIndex + 1} / {cards.length}
            </span>
            <div className="flex gap-4 text-sm">
              <span className="text-green-600">✓ Known: {knownCards.size}</span>
              <span className="text-red-600">⟳ Review: {reviewedCards.size}</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        {!isComplete && currentCard && (
          <Flashcard
            key={currentCard.id}
            word={currentCard.word}
            definition={currentCard.definition}
            category={currentCard.category}
            synonyms={currentCard.synonyms}
            antonyms={currentCard.antonyms}
            derivatives={currentCard.derivatives}
            example={currentCard.example}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
          />
        )}

        {/* Action Buttons */}
        {!isComplete && (
          <div className="mt-8 flex justify-center gap-4">
            <button
              onClick={handleSwipeLeft}
              className="px-8 py-3 bg-red-500 text-white font-semibold rounded-lg shadow-lg hover:bg-red-600 transition-colors"
            >
              Need Review
            </button>
            <button
              onClick={handleSwipeRight}
              className="px-8 py-3 bg-green-500 text-white font-semibold rounded-lg shadow-lg hover:bg-green-600 transition-colors"
            >
              Know It
            </button>
          </div>
        )}

        {/* Completion Message */}
        {isComplete && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Great Job!</h2>
            <p className="text-xl text-gray-600 mb-8">
              You've completed {cards.length} flashcards
            </p>
            <div className="flex gap-4 justify-center">
              <Link
                href="/dashboard"
                className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
              >
                Back to Dashboard
              </Link>
              <button
                onClick={loadCards}
                className="px-8 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
              >
                Study Again
              </button>
            </div>
          </div>
        )}
        </div>
      </main>
    </>
  );
}
