'use client';

import { useState } from 'react';

export interface Period {
  id: 'week' | '1st-nine-weeks' | '2nd-nine-weeks' | '3rd-nine-weeks' | '4th-nine-weeks';
  label: string;
  weekRange: number[];
}

export const PERIODS: Period[] = [
  { id: 'week', label: 'Single Week', weekRange: [] }, // Dynamic based on selectedWeek
  { id: '1st-nine-weeks', label: '1st Nine Weeks', weekRange: Array.from({ length: 9 }, (_, i) => i + 1) },
  { id: '2nd-nine-weeks', label: '2nd Nine Weeks', weekRange: Array.from({ length: 9 }, (_, i) => i + 10) },
  { id: '3rd-nine-weeks', label: '3rd Nine Weeks', weekRange: Array.from({ length: 8 }, (_, i) => i + 19) },
  { id: '4th-nine-weeks', label: '4th Nine Weeks', weekRange: Array.from({ length: 10 }, (_, i) => i + 27) },
];

interface PeriodSelectorProps {
  selectedPeriod: Period['id'];
  onPeriodChange: (period: Period['id']) => void;
}

export function PeriodSelector({ selectedPeriod, onPeriodChange }: PeriodSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentPeriod = PERIODS.find(p => p.id === selectedPeriod) || PERIODS[0];

  return (
    <div className="relative w-full max-w-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg shadow-sm hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-900">{currentPeriod.label}</span>
          <svg
            className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute z-20 w-full mt-2 bg-white border-2 border-gray-200 rounded-lg shadow-lg overflow-hidden">
            {PERIODS.map((period) => {
              const isSelected = period.id === selectedPeriod;

              return (
                <button
                  key={period.id}
                  onClick={() => {
                    onPeriodChange(period.id);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full text-left px-4 py-3 transition-colors
                    ${isSelected
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                    }
                    border-b border-gray-100 last:border-b-0
                  `}
                >
                  <div className="font-medium">{period.label}</div>
                  {period.id !== 'week' && (
                    <div className="text-xs text-gray-500 mt-1">
                      Weeks {period.weekRange[0]}-{period.weekRange[period.weekRange.length - 1]}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
