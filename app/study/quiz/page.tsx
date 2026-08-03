'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navigation } from '@/components/navigation';
import { AudioButton } from '@/components/audio-button';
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

interface QuizQuestion {
  id: string;
  word: string;
  correctAnswer: string;
  options: string[];
  category: 'vocabulary' | 'roots' | 'literary';
  questionType: 'definition' | 'synonym' | 'antonym' | 'derivative' | 'root';
  questionText: string;
  isReview?: boolean;
}

interface QuizResult {
  questionId: string;
  isCorrect: boolean;
  selectedAnswer: string;
  correctAnswer: string;
  word: string;
}

export default function QuizPage() {
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<Period['id']>('week');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [quizComplete, setQuizComplete] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadFromUrlParams();
  }, []);

  useEffect(() => {
    if (selectedWeek !== null) {
      loadQuiz();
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

  async function loadQuiz() {
    setLoading(true);

    // Get user settings including spiral review preference and percentage
    const { data: { user } } = await supabase.auth.getUser();
    let spiralReviewEnabled = true; // default
    let spiralReviewPercentage = 10; // default

    if (user) {
      const { data: userData } = await supabase
        .from('users')
        .select('spiral_review_enabled, spiral_review_percentage')
        .eq('google_user_id', user.id)
        .single();

      if (userData) {
        spiralReviewEnabled = userData.spiral_review_enabled ?? true;
        spiralReviewPercentage = userData.spiral_review_percentage ?? 10;
      }
    }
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

      // Load content items for all weeks in the period
      let query = supabase
        .from('content_items')
        .select('*')
        .in('week', weeksToLoad);

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      const { data: contentItems, error } = await query;

      if (error) {
        console.error('Error loading quiz:', error);
        return;
      }

      if (!contentItems || contentItems.length === 0) {
        setQuestions([]);
        setLoading(false);
        return;
      }

      // Generate quiz questions with multiple choice options
      const quizQuestions = await generateQuizQuestions(contentItems, spiralReviewEnabled, spiralReviewPercentage);
      setQuestions(quizQuestions);
      setCurrentIndex(0);
      setResults([]);
      setQuizComplete(false);
      setShowFeedback(false);
      setSelectedAnswer(null);
    } catch (error) {
      console.error('Error loading quiz:', error);
    } finally {
      setLoading(false);
    }
  }

  async function generateQuizQuestions(items: ContentItem[], spiralReviewEnabled: boolean, spiralReviewPercentage: number): Promise<QuizQuestion[]> {
    const quizQuestions: QuizQuestion[] = [];

    // Calculate how many questions should be from current period vs spiral review
    // For nine-weeks periods, use 40 questions; for single week, use 10 questions
    const totalQuestions = selectedPeriod === 'week' ? 10 : 40;
    const spiralCount = spiralReviewEnabled && selectedWeek !== null && selectedWeek > 1 && selectedPeriod === 'week'
      ? Math.round((totalQuestions * spiralReviewPercentage) / 100)
      : 0;
    const currentWeekCount = totalQuestions - spiralCount;

    // Shuffle items for randomness
    const shuffled = [...items].sort(() => Math.random() - 0.5);

    // Take questions from current week
    const currentWeekQuestions = shuffled.slice(0, Math.min(currentWeekCount, shuffled.length));

    // Add spiral review questions based on percentage
    if (spiralCount > 0) {
      for (let i = 0; i < spiralCount; i++) {
        const spiralQuestion = await getSpiralReviewQuestion();
        if (spiralQuestion) {
          currentWeekQuestions.push(spiralQuestion);
        }
      }
    }

    // Generate quiz questions
    const allAvailableItems = [...items];

    // Generate multiple question types for each item
    const generatedQuestions: QuizQuestion[] = [];

    for (const item of currentWeekQuestions) {
      // Determine available question types based on category and available data
      const questionTypes: Array<{ type: 'definition' | 'synonym' | 'antonym' | 'derivative' | 'root', text: string, answer: string }> = [];

      // Category-specific question types
      if (item.category === 'vocabulary') {
        // Vocabulary: synonyms and antonyms
        if (item.synonyms && item.synonyms.trim()) {
          const synonymList = item.synonyms.split(',').map(s => s.trim()).filter(s => s);
          if (synonymList.length > 0) {
            const randomSynonym = synonymList[Math.floor(Math.random() * synonymList.length)];
            questionTypes.push({
              type: 'synonym',
              text: `Which word is a synonym for "${item.word}"?`,
              answer: randomSynonym
            });
          }
        }

        if (item.antonyms && item.antonyms.trim()) {
          const antonymList = item.antonyms.split(',').map(a => a.trim()).filter(a => a);
          if (antonymList.length > 0) {
            const randomAntonym = antonymList[Math.floor(Math.random() * antonymList.length)];
            questionTypes.push({
              type: 'antonym',
              text: `Which word is an antonym for "${item.word}"?`,
              answer: randomAntonym
            });
          }
        }
      } else if (item.category === 'roots') {
        // Roots: definition and derivatives
        if (item.definition && item.definition.trim()) {
          questionTypes.push({
            type: 'definition',
            text: `What is the definition of the root "${item.word}"?`,
            answer: item.definition
          });
        }

        if (item.derivatives && item.derivatives.trim()) {
          const derivativeList = item.derivatives.split(',').map(d => d.trim()).filter(d => d);
          if (derivativeList.length > 0) {
            const randomDerivative = derivativeList[Math.floor(Math.random() * derivativeList.length)];
            questionTypes.push({
              type: 'derivative',
              text: `Which word is derived from the root "${item.word}"?`,
              answer: randomDerivative
            });
          }
        }
      } else if (item.category === 'literary') {
        // Literary: definition and example
        if (item.definition && item.definition.trim()) {
          questionTypes.push({
            type: 'definition',
            text: `What is the definition of "${item.word}"?`,
            answer: item.definition
          });
        }

        // Note: Example questions would need special handling as they're text-based, not multiple choice
        // For now, we'll focus on definition questions for literary terms
      }

      // Filter out any question types with null or empty answers (safety check)
      const validQuestionTypes = questionTypes.filter(qt => qt.answer && qt.answer.trim());

      // Skip if no valid question types available
      if (validQuestionTypes.length === 0) {
        console.warn(`Skipping item "${item.word}" (${item.category}) - no valid question data available`);
        continue;
      }

      // Pick one question type randomly (equal weight for all available types)
      const selectedQuestion = validQuestionTypes[Math.floor(Math.random() * validQuestionTypes.length)];

      // Get 3 incorrect answers (distractors) based on question type
      let incorrectAnswers: string[] = [];

      // Try to get distractors from database first
      const { data: dbDistractors } = await supabase
        .from('distractors')
        .select('distractor_text')
        .eq('content_item_id', item.id)
        .eq('question_type', selectedQuestion.type)
        .limit(3);

      if (dbDistractors && dbDistractors.length >= 3) {
        // Use distractors from database
        incorrectAnswers = dbDistractors
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map(d => d.distractor_text);
      } else {
        // Fallback: generate distractors from other items
        const otherItems = allAvailableItems.filter(i => i.id !== item.id);

        if (selectedQuestion.type === 'definition') {
          // Use definitions from other items
          incorrectAnswers = otherItems
            .filter(i => i.definition && i.definition.trim())
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(i => i.definition!);
        } else if (selectedQuestion.type === 'synonym') {
          // Use synonyms from other items
          const itemsWithSynonyms = otherItems.filter(i => i.synonyms && i.synonyms.trim());

          incorrectAnswers = itemsWithSynonyms
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(i => {
              const syns = i.synonyms!.split(',').map(s => s.trim()).filter(s => s);
              return syns[Math.floor(Math.random() * syns.length)];
            })
            .filter(s => s);

          // Fallback to definitions if not enough synonyms
          const shuffledOthers = otherItems.sort(() => Math.random() - 0.5);
          let fallbackIndex = 0;
          while (incorrectAnswers.length < 3 && fallbackIndex < shuffledOthers.length) {
            const candidate = shuffledOthers[fallbackIndex].definition;
            if (candidate && candidate.trim() && !incorrectAnswers.includes(candidate)) {
              incorrectAnswers.push(candidate);
            }
            fallbackIndex++;
          }
        } else if (selectedQuestion.type === 'antonym') {
          // Use antonyms from other items
          const itemsWithAntonyms = otherItems.filter(i => i.antonyms && i.antonyms.trim());

          incorrectAnswers = itemsWithAntonyms
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(i => {
              const ants = i.antonyms!.split(',').map(a => a.trim()).filter(a => a);
              return ants[Math.floor(Math.random() * ants.length)];
            })
            .filter(a => a);

          // Fallback to definitions if not enough antonyms
          const shuffledOthers = otherItems.sort(() => Math.random() - 0.5);
          let fallbackIndex = 0;
          while (incorrectAnswers.length < 3 && fallbackIndex < shuffledOthers.length) {
            const candidate = shuffledOthers[fallbackIndex].definition;
            if (candidate && candidate.trim() && !incorrectAnswers.includes(candidate)) {
              incorrectAnswers.push(candidate);
            }
            fallbackIndex++;
          }
        }

        // Final safety check: ensure we have exactly 3 unique distractors
        if (incorrectAnswers.length < 3) {
          const fallbackOptions = otherItems
            .filter(i => i.definition && i.definition.trim() && !incorrectAnswers.includes(i.definition))
            .sort(() => Math.random() - 0.5);

          for (let i = 0; i < fallbackOptions.length && incorrectAnswers.length < 3; i++) {
            incorrectAnswers.push(fallbackOptions[i].definition!);
          }
        }
      }

      // Ensure we have exactly 3 unique distractors (remove duplicates and trim to 3)
      incorrectAnswers = [...new Set(incorrectAnswers)].slice(0, 3);

      // FINAL GUARANTEE: If we still don't have 3 distractors, fetch from any available week
      if (incorrectAnswers.length < 3) {
        const { data: additionalItems } = await supabase
          .from('content_items')
          .select('definition, word')
          .neq('id', item.id)
          .limit(20);

        if (additionalItems) {
          const additionalDistractors = additionalItems
            .map(i => i.definition)
            .filter(def =>
              def &&
              def !== selectedQuestion.answer &&
              !incorrectAnswers.includes(def)
            )
            .sort(() => Math.random() - 0.5);

          while (incorrectAnswers.length < 3 && additionalDistractors.length > 0) {
            incorrectAnswers.push(additionalDistractors.shift()!);
          }
        }
      }

      // Ensure we have exactly 4 total options (1 correct + 3 distractors)
      const allOptions = [selectedQuestion.answer, ...incorrectAnswers].filter(Boolean).slice(0, 4);

      // Shuffle the options
      const shuffledOptions = allOptions.sort(() => Math.random() - 0.5);

      generatedQuestions.push({
        id: item.id,
        word: item.word,
        correctAnswer: selectedQuestion.answer,
        options: shuffledOptions,
        category: item.category,
        questionType: selectedQuestion.type,
        questionText: selectedQuestion.text,
        isReview: item.week !== selectedWeek,
      });
    }

    // Ensure we have at least some questions
    if (generatedQuestions.length === 0) {
      console.warn('No valid quiz questions could be generated - all items may have missing definitions');
    }

    return generatedQuestions;
  }

  async function getSpiralReviewQuestion(): Promise<ContentItem | null> {
    try {
      if (selectedWeek === null) return null;

      // Weight toward more recent weeks
      const priorWeeks = Array.from({ length: selectedWeek - 1 }, (_, i) => i + 1);

      // Weight: more recent weeks have higher probability
      const weightedWeeks: number[] = [];
      priorWeeks.forEach(week => {
        const weight = week; // Week 9 appears 9 times, Week 1 appears 1 time
        for (let i = 0; i < weight; i++) {
          weightedWeeks.push(week);
        }
      });

      // Pick random week from weighted list
      const randomWeek = weightedWeeks[Math.floor(Math.random() * weightedWeeks.length)];

      // Get items from that week
      let query = supabase
        .from('content_items')
        .select('*')
        .eq('week', randomWeek);

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      const { data } = await query;

      if (!data || data.length === 0) return null;

      // Return random item from that week
      return data[Math.floor(Math.random() * data.length)];
    } catch (error) {
      console.error('Error getting spiral review question:', error);
      return null;
    }
  }

  function handleAnswerSelect(answer: string) {
    if (showFeedback) return; // Already answered

    setSelectedAnswer(answer);
    setShowFeedback(true);

    const currentQuestion = questions[currentIndex];
    const isCorrect = answer === currentQuestion.correctAnswer;

    // Record result
    const result: QuizResult = {
      questionId: currentQuestion.id,
      isCorrect,
      selectedAnswer: answer,
      correctAnswer: currentQuestion.correctAnswer,
      word: currentQuestion.word,
    };

    setResults([...results, result]);

    // Save progress to database
    saveProgress(currentQuestion.id, isCorrect);
  }

  function calculateMasteryLevel(correct: number, attempts: number): 'new' | 'learning' | 'developing' | 'proficient' | 'mastered' {
    if (attempts === 0) return 'new';

    const accuracy = correct / attempts;

    if (accuracy < 0.50) return 'learning';
    if (accuracy < 0.75) return 'developing';
    if (accuracy < 0.90) return 'proficient';
    return 'mastered';
  }

  async function saveProgress(contentItemId: string, isCorrect: boolean) {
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

      // Fetch existing progress
      const { data: existingProgress } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('content_item_id', contentItemId)
        .maybeSingle();

      const attempts = (existingProgress?.attempts || 0) + 1;
      const correct = (existingProgress?.correct || 0) + (isCorrect ? 1 : 0);
      const incorrect = (existingProgress?.incorrect || 0) + (isCorrect ? 0 : 1);
      const masteryLevel = calculateMasteryLevel(correct, attempts);

      // Calculate points: 10 for first try correct, 5 for second try correct, 0 otherwise
      let pointsEarned = 0;
      if (isCorrect) {
        if (attempts === 1) {
          pointsEarned = 10;
        } else if (attempts === 2) {
          pointsEarned = 5;
        }
      }

      const { error } = await supabase
        .from('user_progress')
        .upsert({
          user_id: userId,
          content_item_id: contentItemId,
          mastery_level: masteryLevel,
          attempts,
          correct,
          incorrect,
          last_reviewed_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,content_item_id',
        });

      if (error) {
        console.error('Error saving progress:', error);
        return;
      }

      // Update user's total points and weekly points
      if (pointsEarned > 0) {
        const { data: userData, error: fetchError } = await supabase
          .from('users')
          .select('total_points, weekly_points')
          .eq('google_user_id', user.id)
          .single();

        if (fetchError) {
          console.error('Error fetching user points:', fetchError);
          return;
        }

        const newTotalPoints = (userData?.total_points || 0) + pointsEarned;
        const newWeeklyPoints = (userData?.weekly_points || 0) + pointsEarned;

        const { error: updateError } = await supabase
          .from('users')
          .update({
            total_points: newTotalPoints,
            weekly_points: newWeeklyPoints
          })
          .eq('google_user_id', user.id);

        if (updateError) {
          console.error('Error updating user points:', updateError);
          return;
        }
      }

      // Check and update daily goal completion for streak tracking
      await checkAndUpdateDailyGoal(user.id, supabase);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  }

  function handleNext() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      setQuizComplete(true);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading quiz...</div>
      </div>
    );
  }

  if (questions.length === 0) {
    const periodLabel = PERIODS.find(p => p.id === selectedPeriod)?.label || 'Week ' + selectedWeek;
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">No quiz available for {periodLabel}</p>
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

  const currentQuestion = questions[currentIndex];
  const correctCount = results.filter(r => r.isCorrect).length;
  const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

  // Calculate total points earned (10 per correct answer for quizzes)
  const totalPointsEarned = correctCount * 10;

  // Get period label for display
  const periodLabel = selectedPeriod === 'week'
    ? `Week ${selectedWeek}`
    : PERIODS.find(p => p.id === selectedPeriod)?.label || 'Week ' + selectedWeek;

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Mode</h1>
            <p className="text-gray-600">{periodLabel} - {selectedCategory === 'all' ? 'All Categories' : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}</p>
          </div>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
          >
            Back to Dashboard
          </Link>
        </div>

        {!quizComplete ? (
          <>
            {/* Progress */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="text-sm font-medium text-gray-700">
                  Score: {correctCount}/{results.length} ({accuracy}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                    {currentQuestion.category}
                  </span>
                  {currentQuestion.isReview && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                      🔄 Spiral Review
                    </span>
                  )}
                </div>
                <AudioButton text={currentQuestion.word} size="sm" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {currentQuestion.questionText}
              </h2>
              <div className="text-sm text-gray-500 mb-6">
                Question type: <span className="font-medium capitalize">{currentQuestion.questionType}</span>
              </div>

              {/* Answer Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === option;
                  const isCorrect = option === currentQuestion.correctAnswer;
                  const showCorrect = showFeedback && isCorrect;
                  const showIncorrect = showFeedback && isSelected && !isCorrect;

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(option)}
                      disabled={showFeedback}
                      className={`w-full text-left p-3 sm:p-4 rounded-lg border-2 transition-all ${
                        showCorrect
                          ? 'bg-green-50 border-green-500 text-green-900'
                          : showIncorrect
                          ? 'bg-red-50 border-red-500 text-red-900'
                          : isSelected
                          ? 'bg-blue-50 border-blue-500'
                          : 'bg-gray-50 border-gray-200 hover:border-blue-300'
                      } ${showFeedback ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-base sm:text-base font-medium text-gray-900 leading-relaxed break-words">{option}</span>
                        {showCorrect && <span className="text-2xl flex-shrink-0">✓</span>}
                        {showIncorrect && <span className="text-2xl flex-shrink-0">✗</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Feedback */}
              {showFeedback && (
                <div className={`mt-6 p-4 rounded-lg ${
                  selectedAnswer === currentQuestion.correctAnswer
                    ? 'bg-green-50 border-2 border-green-200'
                    : 'bg-red-50 border-2 border-red-200'
                }`}>
                  <p className={`font-semibold mb-2 ${
                    selectedAnswer === currentQuestion.correctAnswer
                      ? 'text-green-900'
                      : 'text-red-900'
                  }`}>
                    {selectedAnswer === currentQuestion.correctAnswer ? '✓ Correct!' : '✗ Incorrect'}
                  </p>
                  {selectedAnswer !== currentQuestion.correctAnswer && (
                    <p className="text-gray-700">
                      The correct answer is: <strong>{currentQuestion.correctAnswer}</strong>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Next Button */}
            {showFeedback && (
              <button
                onClick={handleNext}
                className="w-full py-4 px-6 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
              >
                {currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
              </button>
            )}
          </>
        ) : (
          /* Results */
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">
                {accuracy >= 80 ? '🎉' : accuracy >= 60 ? '👍' : '📚'}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
              <p className="text-xl text-gray-600 mb-4">
                You scored {correctCount}/{questions.length} ({accuracy}%)
              </p>
              <div className="inline-block px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold rounded-lg shadow-lg">
                <span className="text-2xl">+{totalPointsEarned}</span>
                <span className="ml-2 text-lg">points earned! 🌟</span>
              </div>
            </div>

            {/* Review Results */}
            <div className="space-y-3 mb-8">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    result.isCorrect
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{result.word}</p>
                      <p className="text-sm text-gray-600 mt-1">{result.correctAnswer}</p>
                      {!result.isCorrect && (
                        <p className="text-sm text-red-600 mt-1">
                          You answered: {result.selectedAnswer}
                        </p>
                      )}
                    </div>
                    <span className="text-2xl">
                      {result.isCorrect ? '✓' : '✗'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <Link
                href="/dashboard"
                className="flex-1 py-4 text-center bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
              >
                Back to Dashboard
              </Link>
              <button
                onClick={loadQuiz}
                className="flex-1 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
        </div>
      </main>
    </>
  );
}
