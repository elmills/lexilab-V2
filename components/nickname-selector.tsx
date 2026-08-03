'use client';

import { useState, useEffect } from 'react';
import { generateNickname, isNicknameAvailable, validateNickname } from '@/lib/nickname-generator';
import { createClient } from '@/lib/supabase/client';

interface NicknameSelectorProps {
  onComplete: (nickname: string) => void;
}

export function NicknameSelector({ onComplete }: NicknameSelectorProps) {
  const [nickname, setNickname] = useState('');
  const [generatedNickname, setGeneratedNickname] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    handleGenerate();
  }, []);

  async function handleGenerate() {
    setIsGenerating(true);
    setError('');
    try {
      const generated = await generateNickname();
      setGeneratedNickname(generated);
      if (!isCustom) {
        setNickname(generated);
      }
    } catch (err) {
      setError('Failed to generate nickname. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCustomInput(value: string) {
    setNickname(value);
    setError('');

    if (value.length === 0) {
      return;
    }

    const validation = validateNickname(value);
    if (!validation.isValid) {
      setError(validation.error || 'Invalid nickname');
      return;
    }

    // Check uniqueness
    setIsChecking(true);
    const available = await isNicknameAvailable(value);
    setIsChecking(false);

    if (!available) {
      setError('This nickname is already taken');
    }
  }

  async function handleSubmit() {
    if (error || isChecking || !nickname) return;

    const validation = validateNickname(nickname);
    if (!validation.isValid) {
      setError(validation.error || 'Invalid nickname');
      return;
    }

    const available = await isNicknameAvailable(nickname);
    if (!available) {
      setError('This nickname is already taken');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('You must be logged in');
        return;
      }

      const { error: updateError } = await supabase
        .from('users')
        .update({ nickname })
        .eq('google_user_id', user.id);

      if (updateError) {
        setError('Failed to save nickname');
        return;
      }

      onComplete(nickname);
    } catch (err) {
      setError('Failed to save nickname. Please try again.');
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Nickname</h2>
        <p className="text-gray-600 mb-6">
          This will be your display name on the leaderboard
        </p>

        {/* Tab Selector */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => {
              setIsCustom(false);
              setNickname(generatedNickname);
              setError('');
            }}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
              !isCustom
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Auto-Generate
          </button>
          <button
            onClick={() => {
              setIsCustom(true);
              setNickname('');
              setError('');
            }}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
              isCustom
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Custom
          </button>
        </div>

        {!isCustom ? (
          // Auto-generated mode
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border-2 border-blue-200">
              <p className="text-sm text-gray-600 mb-2">Your nickname:</p>
              <p className="text-3xl font-bold text-gray-900">{generatedNickname || '...'}</p>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 px-4 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              {isGenerating ? 'Generating...' : 'Generate Another'}
            </button>
          </div>
        ) : (
          // Custom input mode
          <div className="space-y-2">
            <input
              type="text"
              value={nickname}
              onChange={(e) => handleCustomInput(e.target.value)}
              placeholder="Enter your nickname"
              maxLength={30}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
            />
            <div className="flex justify-between items-center text-sm">
              <span className={`${nickname.length > 30 ? 'text-red-600' : 'text-gray-500'}`}>
                {nickname.length}/30 characters
              </span>
              {isChecking && <span className="text-blue-600">Checking availability...</span>}
            </div>
            <p className="text-xs text-gray-500">
              Only letters, numbers, spaces, hyphens, and underscores allowed
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!nickname || !!error || isChecking}
          className="w-full mt-6 py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
