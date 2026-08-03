'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { AudioButton } from './audio-button';
import { getCategoryClass, type Category } from '@/lib/theme';
import { X, Check } from 'lucide-react';

interface FlashcardProps {
  word: string;
  definition?: string | null;
  category: 'vocabulary' | 'roots' | 'literary';
  synonyms?: string | null;
  antonyms?: string | null;
  derivatives?: string | null;
  example?: string | null;
  onSwipeLeft: () => void;  // Mark for review
  onSwipeRight: () => void; // Mark as known
}

export function Flashcard({
  word,
  definition,
  category,
  synonyms,
  antonyms,
  derivatives,
  example,
  onSwipeLeft,
  onSwipeRight,
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  // Enhanced visual feedback for swipe direction
  const leftIndicatorOpacity = useTransform(x, [-200, -50, 0], [1, 0.5, 0]);
  const rightIndicatorOpacity = useTransform(x, [0, 50, 200], [0, 0.5, 1]);
  const leftIndicatorScale = useTransform(x, [-200, -50, 0], [1.2, 1, 0.8]);
  const rightIndicatorScale = useTransform(x, [0, 50, 200], [0.8, 1, 1.2]);

  // Card color overlay based on swipe direction
  const cardOverlayColor = useTransform(x,
    [-150, -75, 0, 75, 150],
    [
      'rgba(239, 68, 68, 0.3)',  // red-500 with opacity
      'rgba(239, 68, 68, 0.15)',
      'rgba(255, 255, 255, 0)',
      'rgba(34, 197, 94, 0.15)',  // green-500 with opacity
      'rgba(34, 197, 94, 0.3)'
    ]
  );

  function handleDragEnd(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    const swipeThreshold = 100;

    if (info.offset.x > swipeThreshold) {
      // Swiped right - mark as known
      onSwipeRight();
    } else if (info.offset.x < -swipeThreshold) {
      // Swiped left - mark for review
      onSwipeLeft();
    }
  }

  function handleFlip() {
    setIsFlipped(!isFlipped);
  }

  return (
    <div className="relative w-full max-w-lg mx-auto h-96">
      <motion.div
        className="absolute inset-0 cursor-pointer"
        style={{ x, rotate, opacity }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        onDragEnd={handleDragEnd}
      >
        <div
          className="relative w-full h-full"
          style={{ perspective: '1000px' }}
          onClick={handleFlip}
        >
          <motion.div
            className="w-full h-full"
            initial={false}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front of card */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${getCategoryClass(category as Category, 'gradient')} rounded-2xl shadow-2xl flex items-center justify-center p-8 overflow-hidden`}
              style={{ backfaceVisibility: 'hidden' }}
            >
              {/* Color overlay for swipe feedback */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{ backgroundColor: cardOverlayColor }}
              />
              <div className="text-center relative w-full">
                <div className="text-sm font-medium text-white/80 mb-4 uppercase tracking-wide">
                  {category}
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-white break-words">
                  {word}
                </h2>
                <p className="mt-6 text-white/90 text-sm">Tap to flip</p>
              </div>
            </div>

            {/* Back of card */}
            <div
              className="absolute inset-0 bg-white rounded-2xl shadow-2xl p-8 overflow-y-auto"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <div className="h-full flex flex-col">
                {/* Vocabulary: Synonyms & Antonyms */}
                {category === 'vocabulary' && (
                  <>
                    {synonyms && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Synonyms</div>
                        <p className="text-xl text-gray-900">{synonyms}</p>
                      </div>
                    )}

                    {antonyms && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Antonyms</div>
                        <p className="text-xl text-gray-900">{antonyms}</p>
                      </div>
                    )}
                  </>
                )}

                {/* Roots: Definition & Derivatives */}
                {category === 'roots' && (
                  <>
                    {definition && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Definition</div>
                        <p className="text-xl text-gray-900">{definition}</p>
                      </div>
                    )}

                    {derivatives && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Derivatives</div>
                        <p className="text-xl text-gray-900">{derivatives}</p>
                      </div>
                    )}
                  </>
                )}

                {/* Literary: Definition & Example */}
                {category === 'literary' && (
                  <>
                    {definition && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Definition</div>
                        <p className="text-xl text-gray-900">{definition}</p>
                      </div>
                    )}

                    {example && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Example</div>
                        <p className="text-lg text-gray-700 italic">{example}</p>
                      </div>
                    )}
                  </>
                )}

                <div className="mt-auto pt-4">
                  <p className="text-sm text-gray-500 text-center">Tap to flip back</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Audio button - positioned absolutely, outside drag area */}
      <div
        className="absolute bottom-4 right-4 z-50 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <AudioButton text={word} size="md" />
      </div>

      {/* Enhanced Swipe indicators with icons and animations */}
      <motion.div
        className="absolute top-1/2 left-4 -translate-y-1/2 px-6 py-3 bg-red-500 text-white font-bold rounded-lg shadow-2xl flex items-center gap-2 border-4 border-white"
        style={{
          opacity: leftIndicatorOpacity,
          scale: leftIndicatorScale
        }}
      >
        <X className="w-6 h-6" />
        <span className="text-lg">Review</span>
      </motion.div>
      <motion.div
        className="absolute top-1/2 right-4 -translate-y-1/2 px-6 py-3 bg-green-500 text-white font-bold rounded-lg shadow-2xl flex items-center gap-2 border-4 border-white"
        style={{
          opacity: rightIndicatorOpacity,
          scale: rightIndicatorScale
        }}
      >
        <span className="text-lg">Know It</span>
        <Check className="w-6 h-6" />
      </motion.div>
    </div>
  );
}
