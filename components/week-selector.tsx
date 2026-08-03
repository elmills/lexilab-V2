'use client';

import { useState } from 'react';

interface WeekSelectorProps {
  selectedWeek: number;
  onWeekChange: (week: number) => void;
  completedWeeks?: number[];
}

export function WeekSelector({ selectedWeek, onWeekChange, completedWeeks = [] }: WeekSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const weeks = Array.from({ length: 36 }, (_, i) => i + 1);

  return (
    <div className="relative w-full max-w-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg shadow-sm hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-900">Week {selectedWeek}</span>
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
          <div className="absolute z-20 w-full mt-2 bg-white border-2 border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto">
            <div className="grid grid-cols-4 gap-2 p-3">
              {weeks.map((week) => {
                const isCompleted = completedWeeks.includes(week);
                const isSelected = week === selectedWeek;

                return (
                  <button
                    key={week}
                    onClick={() => {
                      onWeekChange(week);
                      setIsOpen(false);
                    }}
                    className={`
                      relative px-3 py-2 rounded-md font-medium text-sm transition-all
                      ${isSelected
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }
                      ${isCompleted && !isSelected ? 'ring-2 ring-green-500' : ''}
                    `}
                  >
                    {week}
                    {isCompleted && !isSelected && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
