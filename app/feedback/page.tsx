'use client';

import { Navigation } from '@/components/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type FeedbackType = 'bug' | 'feature' | 'general' | 'help';

export default function FeedbackPage() {
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Get user's nickname for context
      let nickname = 'Anonymous';
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('nickname, google_user_id')
          .eq('google_user_id', user.id)
          .single();

        if (userData?.nickname) {
          nickname = userData.nickname;
        }
      }

      // Save feedback to database
      const { error: insertError } = await supabase
        .from('feedback')
        .insert({
          user_id: user?.id,
          feedback_type: feedbackType,
          subject,
          message,
          email: email || user?.email,
          user_nickname: nickname,
          status: 'new',
        });

      if (insertError) {
        throw insertError;
      }

      setSubmitted(true);
      setSubject('');
      setMessage('');
      setEmail('');
    } catch (err) {
      setError('Failed to submit feedback. Please try again.');
      console.error('Error submitting feedback:', err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Feedback</h1>
            <p className="text-gray-600">Help us improve LexiLab by sharing your thoughts, reporting bugs, or requesting features.</p>
          </div>

          {submitted ? (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="text-center">
                <div className="text-6xl mb-4">✅</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
                <p className="text-gray-600 mb-6">
                  Your feedback has been submitted successfully. We appreciate you helping us make LexiLab better!
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Feedback Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What type of feedback do you have?
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button
                      type="button"
                      onClick={() => setFeedbackType('bug')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        feedbackType === 'bug'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-3xl mb-1">🐛</div>
                      <div className="text-sm font-medium">Bug Report</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackType('feature')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        feedbackType === 'feature'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-3xl mb-1">💡</div>
                      <div className="text-sm font-medium">Feature Request</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackType('help')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        feedbackType === 'help'
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-3xl mb-1">❓</div>
                      <div className="text-sm font-medium">Need Help</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackType('general')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        feedbackType === 'general'
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-3xl mb-1">💬</div>
                      <div className="text-sm font-medium">General</div>
                    </button>
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Brief summary of your feedback"
                  />
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={8}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder={getPlaceholderText(feedbackType)}
                  />
                </div>

                {/* Optional Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email (optional)
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="If you'd like a response (we already have your Google email)"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>

              {/* Help Text */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Tips for good feedback:</h3>
                <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                  <li><strong>Bug reports:</strong> Include what you were doing, what happened, and what you expected</li>
                  <li><strong>Feature requests:</strong> Explain what you'd like and why it would be helpful</li>
                  <li><strong>General feedback:</strong> Be specific and constructive</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function getPlaceholderText(type: FeedbackType): string {
  switch (type) {
    case 'bug':
      return 'Please describe the bug:\n\n1. What were you doing when it happened?\n2. What did you expect to happen?\n3. What actually happened?\n4. Can you reproduce it consistently?';
    case 'feature':
      return 'Please describe the feature you\'d like:\n\n1. What would this feature do?\n2. How would it help you study better?\n3. Any specific details or examples?';
    case 'help':
      return 'What do you need help with? Please be as specific as possible so we can assist you effectively.';
    case 'general':
      return 'Share your thoughts, suggestions, or comments about LexiLab...';
  }
}
