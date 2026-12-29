import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EventCategoryId, LanguageMode, ResolvedEvent } from '../types/islamic';
import { CATEGORY_MAP, EVENT_CATEGORIES } from '../data/islamicEvents';
import {
  computeCountdown,
  formatGregorianBn,
  formatGregorianEn,
  formatGregorianRangeBn,
  formatGregorianRangeEn,
} from '../lib/bstTime';
import { formatHijriRangeBn, formatHijriRangeEn } from '../lib/hijriCalendar';
import { CountdownClock } from './CountdownClock';

interface EventsExplorerViewProps {
  annualUpcoming: ResolvedEvent[];
  recurringUpcoming: ResolvedEvent[];
  nowUtcMs: number;
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
  onSelectEvent: (event: ResolvedEvent) => void;
}

export function EventsExplorerView({
  annualUpcoming,
  recurringUpcoming,
  nowUtcMs,
  lang,
  onChangeLang,
  onSelectEvent,
}: EventsExplorerViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | EventCategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'estimated'>('all');
  const [includeRecurring, setIncludeRecurring] = useState(true);
  const [query, setQuery] = useState('');

  const allEvents = useMemo(() => {
    const merged = includeRecurring ? [...annualUpcoming, ...recurringUpcoming] : [...annualUpcoming];
    return merged.sort((a, b) => a.targetUtcMs - b.targetUtcMs);
  }, [annualUpcoming, recurringUpcoming, includeRecurring]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEvents.filter((ev) => {
      if (selectedCategory !== 'all' && ev.category !== selectedCategory) return false;
      if (statusFilter !== 'all' && ev.dateStatus !== statusFilter) return false;
      if (q) {
        const hay = `${ev.titleEn} ${ev.titleBn} ${ev.summaryEn} ${ev.summaryBn} ${
          CATEGORY_MAP[ev.category].nameEn
        } ${CATEGORY_MAP[ev.category].nameBn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEvents, selectedCategory, statusFilter, query]);

  const activeCategoryObj = selectedCategory === 'all' ? null : CATEGORY_MAP[selectedCategory];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E0DDD3]">
        <div>
          <div className="text-xs text-[#565B57]">
            Islamic events only · Eight categories · Bangladesh Standard Time
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1A1D1B] balance">
            {lang === 'bn' ? 'সকল ইসলামি উপলক্ষ ও দিবস' : 'Islamic Events Directory'}
          </h1>
          <p className="mt-2 text-sm text-[#565B57] max-w-2xl">
            {lang === 'bn'
              ? 'আটটি নির্দিষ্ট বিভাগে সাজানো সকল প্রধান ও সাধারণ ইসলামি দিবস, ঐতিহাসিক ঘটনা, বিশেষ রজনী ও সুন্নাহ আমল।'
              : 'Browse major religious occasions, special nights, historical milestones, cultural observances, and recurring fasting days—with no national or unrelated public holidays.'}
          </p>
        </div>

        <div className="inline-flex items-center self-start lg:self-auto gap-1 p-1 bg-[#F0EFE9] rounded-md">
          {(
            [
              { id: 'both', label: 'বাংলা + EN' },
              { id: 'en', label: 'English' },
              { id: 'bn', label: 'বাংলা' },
            ] as { id: LanguageMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeLang(opt.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap ${
                lang === opt.id ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs (8 requested categories + All) */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#0F4C3A] text-white'
              : 'bg-white border border-[#D4D0C5] text-[#1A1D1B] hover:bg-[#F0EFE9]'
          }`}
        >
          {lang === 'bn' ? 'সকল বিভাগ' : 'All Categories'}
        </button>
        {EVENT_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#0F4C3A] text-white'
                  : 'bg-white border border-[#D4D0C5] text-[#1A1D1B] hover:bg-[#F0EFE9]'
              }`}
            >
              {lang === 'bn' ? cat.nameBn : cat.nameEn}
            </button>
          );
        })}
      </div>

      {/* Active Category Description */}
      {activeCategoryObj && (
        <div className="mt-4 py-3 border-b border-[#E0DDD3] text-sm text-[#565B57]">
          <span className="font-medium text-[#1A1D1B]">
            {lang === 'bn' ? activeCategoryObj.nameBn : activeCategoryObj.nameEn}:
          </span>{' '}
          {lang === 'bn' ? activeCategoryObj.descriptionBn : activeCategoryObj.descriptionEn}
        </div>
      )}

      {/* Search, Status & Recurring Toolbar */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E0DDD3]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#565B57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'ইসলামি উপলক্ষ খুঁজুন...' : 'Search English or Bengali event name...'}
            className="w-full pl-9 pr-9 py-2 text-sm bg-white border border-[#D4D0C5] rounded-md text-[#1A1D1B] placeholder:text-[#787C78] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#565B57] hover:text-[#1A1D1B] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F0EFE9] rounded-md">
            {(
              [
                { id: 'all', label: 'All Status' },
                { id: 'confirmed', label: 'Confirmed / Observed' },
                { id: 'estimated', label: 'Estimated' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap ${
                  statusFilter === st.id ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#1A1D1B] cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={includeRecurring}
              onChange={(e) => setIncludeRecurring(e.target.checked)}
              className="w-4 h-4 accent-[#0F4C3A] rounded cursor-pointer"
            />
            Include recurring days
          </label>
        </div>
      </div>

      {/* Results count */}
      <div className="py-4 text-xs text-[#565B57]">
        Showing <span className="font-mono font-medium text-[#1A1D1B] tabular-nums">{filtered.length}</span>{' '}
        upcoming Islamic occasions in Bangladesh Standard Time
      </div>

      {/* Event Rows */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border-y border-[#E0DDD3]">
          <p className="font-display text-2xl text-[#1A1D1B]">No matching occasions found</p>
          <p className="mt-1 text-sm text-[#565B57]">
            Try clearing your search query or switching to All Categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setStatusFilter('all');
              setQuery('');
              setIncludeRecurring(true);
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-md cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E0DDD3] border-b border-[#E0DDD3]">
          {filtered.map((event) => {
            const cat = CATEGORY_MAP[event.category];
            const countdown = computeCountdown(event.targetUtcMs, event.endUtcMs, nowUtcMs);
            return (
              <button
                key={event.uid}
                type="button"
                onClick={() => onSelectEvent(event)}
                className="w-full text-left py-5 px-2 -mx-2 hover:bg-[#F0EFE9]/70 transition-colors rounded-md grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center cursor-pointer group"
              >
                <div className="md:col-span-6">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#565B57] mb-1">
                    <span>{lang === 'bn' ? cat.nameBn : cat.nameEn}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        event.dateStatus === 'confirmed'
                          ? 'text-[#0F4C3A] font-medium'
                          : 'text-[#7A5C2E] font-medium'
                      }
                    >
                      {lang === 'bn' ? event.statusLabelBn : event.statusLabelEn}
                    </span>
                    {event.consensus === 'varied_traditions' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#7A5C2E]">Tradition note</span>
                      </>
                    )}
                    {event.consensus === 'regional_cultural' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#565B57]">Regional custom</span>
                      </>
                    )}
                  </div>
                  <div className="font-display text-xl sm:text-2xl font-semibold text-[#1A1D1B] group-hover:text-[#0F4C3A] transition-colors leading-snug">
                    {lang === 'bn' ? event.titleBn : event.titleEn}
                  </div>
                  {lang === 'both' && (
                    <div className="bn-text text-sm text-[#565B57] mt-0.5">{event.titleBn}</div>
                  )}
                </div>

                <div className="md:col-span-3 text-sm">
                  <div className="text-[#1A1D1B] font-medium">
                    {lang === 'bn'
                      ? formatHijriRangeBn(event.hijri, event.hijriEnd)
                      : formatHijriRangeEn(event.hijri, event.hijriEnd)}
                  </div>
                  <div className="text-xs text-[#565B57] mt-0.5">
                    {event.startsAtMaghrib && event.eveningStartGregorian
                      ? lang === 'bn'
                        ? `রাত: ${formatGregorianBn(event.eveningStartGregorian)} (${event.maghribTimeBn})`
                        : `Eve: ${formatGregorianEn(event.eveningStartGregorian, true)} (${event.maghribTimeEn})`
                      : lang === 'bn'
                      ? formatGregorianRangeBn(event.gregorian, event.gregorianEnd)
                      : formatGregorianRangeEn(event.gregorian, event.gregorianEnd)}
                  </div>
                </div>

                <div className="md:col-span-3 md:text-right flex md:flex-col items-center md:items-end justify-between gap-2">
                  <CountdownClock
                    parts={countdown}
                    variant="compact"
                    lang={lang}
                    startsAtMaghrib={event.startsAtMaghrib}
                  />
                  <span className="text-xs text-[#565B57] group-hover:text-[#0F4C3A]">
                    {lang === 'bn' ? 'বিস্তারিত →' : 'Details →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
