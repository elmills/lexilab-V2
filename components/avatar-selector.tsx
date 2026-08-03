'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface AvatarSelectorProps {
  onComplete: (avatarUrl: string) => void;
  initialAvatar?: string;
}

// 30 avatar options using emojis
const avatars = [
  '📚', '✏️', '📖', '🎓', '🧠', '💡', '⭐', '🌟',
  '🎨', '🎭', '🎪', '🎬', '🎵', '🎸', '🎺', '🎻',
  '🦁', '🦊', '🐺', '🐻', '🐼', '🐨', '🐯', '🦅',
  '🌈', '🔥', '⚡', '🌙', '☀️', '🪐'
];

export function AvatarSelector({ onComplete, initialAvatar }: AvatarSelectorProps) {
  const [selectedAvatar, setSelectedAvatar] = useState(initialAvatar || avatars[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const supabase = createClient();

  async function handleSubmit() {
    setIsSaving(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('You must be logged in');
        setIsSaving(false);
        return;
      }

      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar: selectedAvatar })
        .eq('google_user_id', user.id);

      if (updateError) {
        setError('Failed to save avatar');
        setIsSaving(false);
        return;
      }

      onComplete(selectedAvatar);
    } catch (err) {
      setError('Failed to save avatar. Please try again.');
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Avatar</h2>
        <p className="text-gray-600 mb-6">
          Pick an emoji to represent you on the leaderboard
        </p>

        {/* Selected Avatar Preview */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-8 mb-6 text-center border-2 border-blue-200">
          <p className="text-sm text-gray-600 mb-2">Selected Avatar:</p>
          <div className="text-8xl">{selectedAvatar}</div>
        </div>

        {/* Avatar Grid */}
        <div className="grid grid-cols-8 gap-3 mb-6 max-h-64 overflow-y-auto">
          {avatars.map((avatar) => (
            <button
              key={avatar}
              onClick={() => setSelectedAvatar(avatar)}
              className={`
                aspect-square text-4xl rounded-lg transition-all hover:scale-110
                ${selectedAvatar === avatar
                  ? 'bg-blue-100 ring-4 ring-blue-500 scale-110'
                  : 'bg-gray-50 hover:bg-gray-100'
                }
              `}
            >
              {avatar}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
