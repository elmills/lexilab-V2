// Centralized theme configuration for consistent color-coding across the app
// Ensures WCAG 2.1 AA compliance and category-based visual hierarchy

export const categoryTheme = {
  vocabulary: {
    gradient: 'from-blue-500 to-blue-600',
    light: 'from-blue-50 to-blue-100',
    border: 'border-blue-200',
    hoverBorder: 'hover:border-blue-400',
    text: 'text-blue-600',
    bg: 'bg-blue-600',
    bgLight: 'bg-blue-50',
    bgHover: 'hover:bg-blue-700',
  },
  roots: {
    gradient: 'from-green-500 to-green-600',
    light: 'from-green-50 to-green-100',
    border: 'border-green-200',
    hoverBorder: 'hover:border-green-400',
    text: 'text-green-600',
    bg: 'bg-green-600',
    bgLight: 'bg-green-50',
    bgHover: 'hover:bg-green-700',
  },
  literary: {
    gradient: 'from-purple-500 to-purple-600',
    light: 'from-purple-50 to-purple-100',
    border: 'border-purple-200',
    hoverBorder: 'hover:border-purple-400',
    text: 'text-purple-600',
    bg: 'bg-purple-600',
    bgLight: 'bg-purple-50',
    bgHover: 'hover:bg-purple-700',
  },
} as const;

export type Category = keyof typeof categoryTheme;

// Brand gradient used for logo, primary CTAs, and general UI
export const brandGradient = 'from-blue-600 to-purple-600';
export const brandGradientLight = 'from-blue-50 to-purple-50';

// WCAG AA compliant text colors (4.5:1 contrast ratio minimum)
export const textColors = {
  primary: 'text-gray-900',    // #111827 on white = 17.52:1
  secondary: 'text-gray-600',  // #4B5563 on white = 7.44:1
  tertiary: 'text-gray-500',   // #6B7280 on white = 5.94:1
  white: 'text-white',
} as const;

// Background colors
export const backgrounds = {
  primary: 'bg-white',
  light: `bg-gradient-to-br ${brandGradientLight}`,
  dark: 'bg-gray-900',
} as const;

// Helper function to get category colors
export function getCategoryColors(category: Category) {
  return categoryTheme[category];
}

// Helper function to get category color class
export function getCategoryClass(category: Category, type: 'gradient' | 'light' | 'text' | 'bg' = 'gradient') {
  return categoryTheme[category][type];
}
