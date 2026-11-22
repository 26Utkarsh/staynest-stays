import {
  LayoutGrid,
  Waves,
  Trees,
  Building2,
  Mountain,
  Crown,
  Landmark,
  Home,
  SlidersHorizontal,
} from 'lucide-react';

const CATEGORIES = [
  { label: 'All', icon: LayoutGrid },
  { label: 'Beachfront', icon: Waves },
  { label: 'Cabins', icon: Trees },
  { label: 'Modern', icon: Home },
  { label: 'Countryside', icon: Mountain },
  { label: 'Luxury', icon: Crown },
  { label: 'City Lofts', icon: Building2 },
  { label: 'Heritage', icon: Landmark },
];

interface CategoryBarProps {
  selected: string;
  onSelect: (category: string) => void;
  onOpenFilters: () => void;
  hasActiveFilters: boolean;
}

export function CategoryBar({ selected, onSelect, onOpenFilters, hasActiveFilters }: CategoryBarProps) {
  return (
    <div className="border-b border-neutral-200 dark:border-[#1F1F1F] bg-white dark:bg-black transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 py-2 sm:py-3">
        <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map(({ label, icon: Icon }) => {
            const active = selected === label;
            return (
              <button
                type="button"
                key={label}
                onClick={() => onSelect(label)}
                className={`flex flex-col items-center gap-1 pb-1.5 border-b-2 shrink-0 transition min-h-[44px] justify-center px-1 cursor-pointer ${
                  active
                    ? 'border-neutral-900 dark:border-[#006EFE] text-neutral-900 dark:text-[#EDEDED] font-semibold'
                    : 'border-transparent text-neutral-500 dark:text-[#9CA3AF] hover:text-neutral-800 dark:hover:text-[#EDEDED] hover:border-neutral-300 dark:hover:border-[#262626]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] sm:text-xs">{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenFilters}
          className={`shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border text-xs font-semibold transition min-h-[44px] cursor-pointer ${
            hasActiveFilters
              ? 'border-neutral-900 dark:border-[#006EFE] bg-neutral-900 dark:bg-[#006EFE] text-white shadow-xs'
              : 'border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] text-neutral-800 dark:text-[#EDEDED] hover:border-neutral-900 dark:hover:border-[#383838]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
        </button>
      </div>
    </div>
  );
}
