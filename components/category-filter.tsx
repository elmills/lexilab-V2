'use client';

type Category = 'vocabulary' | 'roots' | 'literary' | 'all';

interface CategoryFilterProps {
  selectedCategory: Category;
  onCategoryChange: (category: Category) => void;
}

const categories: { value: Category; label: string; color: string }[] = [
  { value: 'all', label: 'All', color: 'bg-gray-500' },
  { value: 'vocabulary', label: 'Vocabulary', color: 'bg-blue-500' },
  { value: 'roots', label: 'Roots', color: 'bg-green-500' },
  { value: 'literary', label: 'Literary', color: 'bg-purple-500' },
];

export function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {categories.map((category) => {
        const isSelected = category.value === selectedCategory;

        return (
          <button
            key={category.value}
            onClick={() => onCategoryChange(category.value)}
            className={`
              px-4 py-2 rounded-lg font-medium text-sm transition-all
              ${isSelected
                ? `${category.color} text-white shadow-md scale-105`
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
