import { useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Tag,
  Users,
  Waves,
  Trees,
  Crown,
  Landmark,
} from 'lucide-react';
import { SearchFilters } from '../types';

export interface DealPromo {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  highlightText: string;
  image: string;
  accentGradient: string;
  icon: typeof Waves;
  filterPatch: Partial<SearchFilters>;
}

const STAYNEST_DEALS: DealPromo[] = [
  {
    id: 'goa-coastal',
    badge: 'UP TO 20% OFF',
    title: 'Goa Beachfront Escapes',
    subtitle: 'Infinity pool villas & seafront shacks in Vagator and Agonda.',
    ctaLabel: 'Explore Goa Stays',
    highlightText: 'From ₹5,900 / night',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80',
    accentGradient: 'from-rose-600/90 via-neutral-950/70 to-neutral-950/30',
    icon: Waves,
    filterPatch: { category: 'Beachfront', location: 'Goa', guests: 1, maxPrice: '' },
  },
  {
    id: 'make-an-offer',
    badge: 'LIVE NEGOTIATION',
    title: 'Name Your Rate on Luxury Stays',
    subtitle: 'Submit custom nightly offers directly to hosts on 3+ night stays.',
    ctaLabel: 'Browse Luxury',
    highlightText: 'Instant Auto-Accept Deals',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
    accentGradient: 'from-amber-600/85 via-neutral-950/70 to-neutral-950/30',
    icon: Crown,
    filterPatch: { category: 'Luxury', location: '', guests: 1, maxPrice: '' },
  },
  {
    id: 'group-split-pay',
    badge: '0% SPLIT FEE',
    title: 'Group Getaways Made Effortless',
    subtitle: 'Split booking totals up to 20 ways with individual share links.',
    ctaLabel: 'Find Group Villas',
    highlightText: '4+ Guest Properties',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    accentGradient: 'from-blue-600/90 via-neutral-950/70 to-neutral-950/30',
    icon: Users,
    filterPatch: { category: 'All', location: '', guests: 4, maxPrice: '' },
  },
  {
    id: 'manali-cabins',
    badge: 'WINTER SPECIAL',
    title: 'Himalayan Cedar A-Frames',
    subtitle: 'Heated timber cabins with snow-peak views in Old Manali.',
    ctaLabel: 'View Cabins',
    highlightText: 'Save on Weekends',
    image: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1000&q=80',
    accentGradient: 'from-emerald-700/90 via-neutral-950/70 to-neutral-950/30',
    icon: Trees,
    filterPatch: { category: 'Cabins', location: '', guests: 1, maxPrice: '' },
  },
  {
    id: 'udaipur-heritage',
    badge: 'HOST PICK',
    title: 'Royal Lakefront Havelis',
    subtitle: 'Restored 18th-century sandstone suites with complimentary breakfast.',
    ctaLabel: 'Explore Heritage',
    highlightText: 'Top Rated 4.98 ★',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80',
    accentGradient: 'from-purple-700/85 via-neutral-950/70 to-neutral-950/30',
    icon: Landmark,
    filterPatch: { category: 'Heritage', location: '', guests: 1, maxPrice: '' },
  },
];

interface DealsBannerProps {
  activeDealId: string | null;
  onSelectDeal: (deal: DealPromo) => void;
  onClearDeal: () => void;
}

export function DealsBanner({ activeDealId, onSelectDeal, onClearDeal }: DealsBannerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollByDirection(direction: 'left' | 'right') {
    if (!scrollRef.current) return;
    const distance = direction === 'left' ? -380 : 380;
    scrollRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  }

  return (
    <section aria-label="StayNest Best Deals" className="mb-8">
      <div className="flex items-center justify-between gap-4 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand/10 dark:bg-[#006EFE]/20 text-brand dark:text-[#60A5FA] border border-brand/20 dark:border-[#006EFE]/30 shrink-0">
            <Sparkles className="w-3 h-3" />
            Best Deals
          </span>
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-[#EDEDED] truncate">
            Curated seasonal offers &amp; featured stays
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeDealId && (
            <button
              type="button"
              onClick={onClearDeal}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border border-neutral-300 dark:border-[#262626] text-neutral-700 dark:text-[#EDEDED] hover:bg-neutral-100 dark:hover:bg-[#141414] transition cursor-pointer"
            >
              Show all stays
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByDirection('left')}
              aria-label="Scroll deals left"
              className="w-9 h-9 rounded-full border border-neutral-200 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] text-neutral-700 dark:text-[#EDEDED] hover:border-neutral-400 dark:hover:border-[#383838] hover:shadow-xs flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection('right')}
              aria-label="Scroll deals right"
              className="w-9 h-9 rounded-full border border-neutral-200 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] text-neutral-700 dark:text-[#EDEDED] hover:border-neutral-400 dark:hover:border-[#383838] hover:shadow-xs flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1"
      >
        {STAYNEST_DEALS.map((deal) => {
          const Icon = deal.icon;
          const isActive = activeDealId === deal.id;

          return (
            <button
              key={deal.id}
              type="button"
              onClick={() => (isActive ? onClearDeal() : onSelectDeal(deal))}
              className={`group relative w-[86%] sm:w-[350px] lg:w-[390px] h-[178px] shrink-0 snap-start rounded-2xl overflow-hidden text-left transition-all duration-300 cursor-pointer border ${
                isActive
                  ? 'border-brand dark:border-[#006EFE] ring-2 ring-brand/30 dark:ring-[#006EFE]/40 shadow-lg'
                  : 'border-neutral-200/80 dark:border-[#1F1F1F] hover:border-neutral-400 dark:hover:border-[#383838] shadow-sm hover:shadow-md'
              }`}
            >
              {/* Background Photography */}
              <img
                src={deal.image}
                alt={deal.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />

              {/* High-Contrast Gradient Scrim */}
              <div
                className={`absolute inset-0 bg-gradient-to-r ${deal.accentGradient} transition-opacity`}
              />

              {/* Card Content */}
              <div className="relative h-full p-5 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md border border-white/25 text-white">
                    <Tag className="w-3 h-3" />
                    {deal.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/90 bg-black/35 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/10">
                    <Icon className="w-3 h-3" />
                    {deal.highlightText}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold leading-tight text-white drop-shadow-xs">
                    {deal.title}
                  </h3>
                  <p className="text-xs text-white/85 mt-1 line-clamp-2 max-w-[92%]">
                    {deal.subtitle}
                  </p>

                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/15 group-hover:bg-white group-hover:text-neutral-900 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/25 transition-colors">
                    <span>{isActive ? 'Active Filter · Reset' : deal.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
