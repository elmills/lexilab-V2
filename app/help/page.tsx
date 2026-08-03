'use client';

import { Navigation } from '@/components/navigation';
import { useState } from 'react';

type Section = 'getting-started' | 'install-app' | 'study-modes' | 'progress' | 'gamification' | 'profile' | 'faq';

export default function HelpPage() {
  const [activeSection, setActiveSection] = useState<Section>('getting-started');

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Help & Documentation</h1>
            <p className="text-gray-600">Learn how to master AP English 12 vocabulary with LexiLab</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {/* Sidebar Navigation */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-4 sticky top-6">
                <nav className="space-y-2">
                  <button
                    onClick={() => setActiveSection('getting-started')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'getting-started'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Getting Started
                  </button>
                  <button
                    onClick={() => setActiveSection('install-app')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'install-app'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Install App
                  </button>
                  <button
                    onClick={() => setActiveSection('study-modes')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'study-modes'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Study Modes
                  </button>
                  <button
                    onClick={() => setActiveSection('progress')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'progress'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Progress Tracking
                  </button>
                  <button
                    onClick={() => setActiveSection('gamification')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'gamification'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Points & Levels
                  </button>
                  <button
                    onClick={() => setActiveSection('profile')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'profile'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Profile & Settings
                  </button>
                  <button
                    onClick={() => setActiveSection('faq')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeSection === 'faq'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    FAQ
                  </button>
                </nav>
              </div>
            </div>

            {/* Content Area */}
            <div className="md:col-span-3">
              <div className="bg-white rounded-xl shadow-lg p-8">
                {activeSection === 'getting-started' && <GettingStarted />}
                {activeSection === 'study-modes' && <StudyModes />}
                {activeSection === 'progress' && <ProgressTracking />}
                {activeSection === 'gamification' && <Gamification />}
                {activeSection === 'profile' && <ProfileSettings />}
                {activeSection === 'faq' && <FAQ />}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function GettingStarted() {
  return (
    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Getting Started</h2>

      <div className="space-y-6">
        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Welcome to LexiLab! 🎓</h3>
          <p className="text-gray-700 mb-4">
            LexiLab is your interactive vocabulary mastery platform for AP English 12. The curriculum is organized into 36 weeks,
            with three categories of content: <span className="text-blue-600 font-semibold">Vocabulary</span>,
            <span className="text-green-600 font-semibold"> Roots</span>, and
            <span className="text-purple-600 font-semibold"> Literary Terms</span>.
          </p>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">First-Time Setup</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Sign in with your Google account</li>
            <li>Choose or create a unique literary nickname</li>
            <li>Select your avatar emoji</li>
            <li>You're ready to start studying!</li>
          </ol>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Selecting Content</h3>
          <p className="text-gray-700 mb-4">
            On the dashboard, you can:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li><strong>Choose a week (1-36):</strong> Select which week's content you want to study</li>
            <li><strong>Filter by category:</strong> Focus on Vocabulary, Roots, Literary Terms, or study All categories together</li>
            <li><strong>See your progress:</strong> Completed weeks are marked with a checkmark ✓</li>
          </ul>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Navigation</h3>
          <p className="text-gray-700 mb-4">
            Use the navigation bar to access:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li><strong>Dashboard:</strong> Select weeks and start studying</li>
            <li><strong>Progress:</strong> View your mastery levels and statistics</li>
            <li><strong>Leaderboard:</strong> See how you rank against other students</li>
            <li><strong>Profile:</strong> Manage your nickname, avatar, and settings</li>
            <li><strong>Help:</strong> Access this documentation (you're here now!)</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function StudyModes() {
  return (
    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Study Modes</h2>

      <div className="space-y-8">
        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">📚 Flashcards</h3>
          <p className="text-gray-700 mb-4">
            Interactive flashcards help you learn vocabulary through spaced repetition.
          </p>
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-gray-900 mb-2">How to Use:</h4>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li><strong>Tap to flip:</strong> Click or tap the card to reveal the definition</li>
              <li><strong>Swipe right (→):</strong> Mark as "Know It" if you've mastered the word</li>
              <li><strong>Swipe left (←):</strong> Mark for "Review" if you need more practice</li>
              <li><strong>Audio button (🔉):</strong> Hear the word pronounced correctly</li>
            </ul>
          </div>
          <p className="text-gray-700">
            <strong>Points earned:</strong> 10 points for each card reviewed
          </p>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">🎯 Quiz Mode</h3>
          <p className="text-gray-700 mb-4">
            Test your knowledge with multiple-choice questions.
          </p>
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-gray-900 mb-2">How to Use:</h4>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Read the word or term at the top</li>
              <li>Select the correct definition from 4 choices</li>
              <li>Get instant feedback on your answer</li>
              <li>Review your results at the end</li>
              <li>Click "Try Again" to retry incorrect questions</li>
            </ul>
          </div>
          <p className="text-gray-700">
            <strong>Points earned:</strong> 15 points for each correct answer
          </p>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">🔄 Spiral Review</h3>
          <p className="text-gray-700 mb-4">
            Starting in Week 2, your quizzes will include 10% review questions from previous weeks to help reinforce long-term retention.
          </p>
          <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Review questions are marked with a 🔄 Spiral Review badge</li>
              <li>Questions from recent weeks appear more frequently</li>
              <li>No duplicate questions in a single session</li>
            </ul>
          </div>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">🎮 Matching Game</h3>
          <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 italic">Coming soon! Match words with their definitions in a timed challenge.</p>
          </div>
        </section>
      </div>
    </div>
  );
}

function ProgressTracking() {
  return (
    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Progress Tracking</h2>

      <div className="space-y-6">
        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Mastery Levels</h3>
          <p className="text-gray-700 mb-4">
            Your mastery of each word is calculated based on your performance in quizzes and flashcards:
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-32 h-6 bg-gradient-to-r from-red-500 to-red-600 rounded"></div>
              <span className="text-gray-700"><strong>0-39%:</strong> Needs Practice</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-32 h-6 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded"></div>
              <span className="text-gray-700"><strong>40-69%:</strong> Learning</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-32 h-6 bg-gradient-to-r from-green-500 to-green-600 rounded"></div>
              <span className="text-gray-700"><strong>70-89%:</strong> Proficient</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-32 h-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded"></div>
              <span className="text-gray-700"><strong>90-100%:</strong> Mastered</span>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Progress Page</h3>
          <p className="text-gray-700 mb-4">
            Visit the Progress page to see:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Your overall mastery level by category (Vocabulary, Roots, Literary)</li>
            <li>Which weeks you've completed</li>
            <li>Total study time and sessions</li>
            <li>Your learning trends over time</li>
          </ul>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Weekly Completion</h3>
          <p className="text-gray-700">
            A week is marked as complete when you've achieved at least 70% mastery on the majority of words in that week's content.
          </p>
        </section>
      </div>
    </div>
  );
}

function Gamification() {
  return (
    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Points & Levels</h2>

      <div className="space-y-6">
        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Earning Points</h3>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
            <ul className="space-y-2 text-gray-700">
              <li>📚 <strong>Flashcard Review:</strong> 10 points per card</li>
              <li>🎯 <strong>Correct Quiz Answer:</strong> 15 points</li>
              <li>🔥 <strong>Daily Streak Bonus:</strong> 5 points per day of your streak</li>
            </ul>
          </div>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Level System</h3>
          <p className="text-gray-700 mb-4">
            Your level increases as you earn more total points:
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-semibold text-gray-900">Level 1</span>
              <span className="text-gray-600">0 - 499 points</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="font-semibold text-gray-900">Level 2</span>
              <span className="text-gray-600">500 - 1,249 points</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="font-semibold text-gray-900">Level 3</span>
              <span className="text-gray-600">1,250 - 2,499 points</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <span className="font-semibold text-gray-900">Level 4</span>
              <span className="text-gray-600">2,500 - 4,999 points</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span className="font-semibold text-gray-900">Level 5</span>
              <span className="text-gray-600">5,000 - 9,999 points</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="font-semibold text-gray-900">Level 6</span>
              <span className="text-gray-600">10,000+ points</span>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Daily Streaks 🔥</h3>
          <p className="text-gray-700 mb-4">
            Study every day to build your streak! Your streak:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Increases by 1 each day you study</li>
            <li>Gives you bonus points (5 points × streak days)</li>
            <li>Resets if you miss more than 48 hours</li>
            <li>Tracks your longest streak ever</li>
          </ul>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Leaderboards 🏆</h3>
          <p className="text-gray-700 mb-4">
            Compete with your classmates on two leaderboards:
          </p>
          <div className="space-y-3">
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Weekly Leaderboard</h4>
              <p className="text-gray-700">Shows the top 10 students by points earned this week. Resets every Monday.</p>
            </div>
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">All-Time Leaderboard</h4>
              <p className="text-gray-700">Shows the top 50 students by total points ever earned.</p>
            </div>
          </div>
          <p className="text-gray-700 mt-4">
            <strong>Privacy:</strong> You can opt out of leaderboards in your Profile settings.
          </p>
        </section>
      </div>
    </div>
  );
}

function ProfileSettings() {
  return (
    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Profile & Settings</h2>

      <div className="space-y-6">
        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Literary Nickname</h3>
          <p className="text-gray-700 mb-4">
            Your nickname appears on leaderboards and is visible to other students. Choose wisely!
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Generated from famous literary characters and authors</li>
            <li>Must be unique (we'll add a number if needed)</li>
            <li>Can be changed once per month</li>
            <li>Profanity is automatically filtered</li>
          </ul>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Avatar</h3>
          <p className="text-gray-700">
            Choose from 30 emoji avatars to represent you on leaderboards and throughout the app. You can change your avatar anytime!
          </p>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Leaderboard Privacy</h3>
          <p className="text-gray-700 mb-4">
            You can opt in or out of leaderboards at any time:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li><strong>Opt In:</strong> Your nickname and avatar appear on leaderboards</li>
            <li><strong>Opt Out:</strong> You won't appear on leaderboards, but can still see your own rank</li>
          </ul>
          <p className="text-gray-700 mt-3">
            Change this setting on your Profile page.
          </p>
        </section>

        <section>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Sign Out</h3>
          <p className="text-gray-700">
            Click "Sign Out" in the navigation menu to log out of your account. Your progress is automatically saved.
          </p>
        </section>
      </div>
    </div>
  );
}

function FAQ() {
  return (
    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>

      <div className="space-y-6">
        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">What happens if I miss a day?</h3>
          <p className="text-gray-700">
            Your progress is saved automatically. Your streak will reset if you don't study for more than 48 hours, but all your points, levels, and mastery progress remain intact.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Can I study ahead?</h3>
          <p className="text-gray-700">
            Absolutely! All 36 weeks of content are available from day one. Study at your own pace.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Do I need to finish a week before moving to the next one?</h3>
          <p className="text-gray-700">
            No, you can jump between weeks freely. However, completing weeks in order helps build a strong foundation.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">How is mastery calculated?</h3>
          <p className="text-gray-700">
            Mastery is based on your accuracy in quizzes. The more correct answers you give for a word, the higher your mastery level for that word.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">What's the difference between weekly points and total points?</h3>
          <p className="text-gray-700">
            Total points are all the points you've earned since you started using LexiLab. Weekly points reset every Monday and are used for the weekly leaderboard competition.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Can I use LexiLab on my phone?</h3>
          <p className="text-gray-700">
            Yes! LexiLab is fully responsive and works on any device - phone, tablet, or computer. Just visit the same URL on any device.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Does LexiLab work offline?</h3>
          <p className="text-gray-700">
            You need an internet connection to load content and save your progress. Make sure you're connected while studying.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Why can't I hear audio pronunciations?</h3>
          <p className="text-gray-700">
            Text-to-speech may not be supported on your browser. Try using Chrome, Safari, or Edge for the best experience. If you see a muted speaker icon (🔇), your browser doesn't support this feature.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">How do I report a bug or suggest a feature?</h3>
          <p className="text-gray-700">
            Contact your teacher or use the feedback form to report issues or request new features. We're always improving LexiLab!
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Will my teacher see my progress?</h3>
          <p className="text-gray-700">
            Teachers can see class-wide statistics, but individual progress tracking depends on your school's setup. Your mastery levels and points are always visible to you on your Progress page.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">What if I forget my Google password?</h3>
          <p className="text-gray-700">
            Use Google's password recovery process. LexiLab doesn't store passwords - we use Google OAuth for secure sign-in.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Can I delete my account?</h3>
          <p className="text-gray-700">
            Contact your teacher if you need to delete your account. All your data will be permanently removed.
          </p>
        </section>
      </div>
    </div>
  );
}
