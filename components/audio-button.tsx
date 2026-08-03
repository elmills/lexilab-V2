'use client';

import { useState, useEffect } from 'react';
import { tts } from '@/lib/text-to-speech';

interface AudioButtonProps {
  text: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function AudioButton({ text, className = '', size = 'md' }: AudioButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Check if TTS is supported
    setIsSupported(tts.isAvailable());
  }, []);

  const handleClick = async () => {
    if (!isSupported) return;

    try {
      setIsPlaying(true);
      await tts.speak(text);
    } catch (error) {
      console.error('Error speaking text:', error);
    } finally {
      setIsPlaying(false);
    }
  };

  if (!isSupported) {
    return (
      <button
        disabled
        className={`opacity-50 cursor-not-allowed ${getSizeClasses(size)} ${className}`}
        title="Audio not available in this browser"
      >
        <span className="text-2xl">🔇</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPlaying}
      className={`bg-white rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 ${getSizeClasses(size)} ${className}`}
      title={isPlaying ? 'Playing...' : 'Listen to pronunciation'}
      aria-label={isPlaying ? 'Playing audio' : 'Play audio'}
    >
      <span className="text-2xl">
        {isPlaying ? '🔊' : '🔉'}
      </span>
    </button>
  );
}

function getSizeClasses(size: 'sm' | 'md' | 'lg'): string {
  switch (size) {
    case 'sm':
      return 'w-10 h-10 min-w-[44px] min-h-[44px]'; // WCAG touch target minimum
    case 'md':
      return 'w-12 h-12 min-w-[48px] min-h-[48px]';
    case 'lg':
      return 'w-16 h-16';
    default:
      return 'w-12 h-12 min-w-[48px] min-h-[48px]';
  }
}
