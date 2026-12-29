import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LanguageMode, ResolvedEvent } from '../types/islamic';
import { CATEGORY_MAP } from '../data/islamicEvents';
import {
  addGregorianDays,
  computeCountdown,
  formatBstClock,
  formatBstClockBn,
  formatBstTimeShortBn,
  formatBstTimeShortEn,
  formatGregorianBn,
  formatGregorianEn,
  formatGregorianRangeBn,
  formatGregorianRangeEn,
  getBstParts,
  getDhakaSolarTimes,
  getTodayBst,
  toBengaliDigits,
  WEEKDAYS_BN,
  WEEKDAYS_EN,
  getGregorianWeekday,
} from '../lib/bstTime';
import {
  formatHijriBn,
  formatHijriEn,
  formatHijriRangeBn,
  formatHijriRangeEn,
  getTodayHijriBst,
  gregorianToHijri,
  HIJRI_MONTHS,
} from '../lib/hijriCalendar';
import { CountdownClock } from './CountdownClock';
import { ActiveTab } from './Header';

interface HomeViewProps {
  nowUtcMs: number;
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
  heroSlides: ResolvedEvent[];
  upcomingTimeline: ResolvedEvent[];
  onSelectEvent: (event: ResolvedEvent) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenMonth: (hijriYear: number, hijriMonth: number) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_crescent_dawn_1798538903388.jpg';
const ALMANAC_IMAGE = '/src/assets/images/almanac_manuscript_1798538905829.jpg';
const COURTYARD_IMAGE = '/src/assets/images/mosque_courtyard_1798538905125.jpg';
const ARCH_IMAGE = '/src/assets/images/twilight_crescent_arch_1798538906231.jpg';

function shortSlideLabel(title: string): string {
  return title
    .replace(/\s*\(.*?\)\s*/g, '')
    .replace(/^Odd Night — Seeking\s+/i, '')
    .replace(/^Start of Sacred Month of\s+/i, '')
    .replace(/^Start of\s+/i, '')
    .replace(/^First Day of\s+/i, '')
    .replace(/^Day of the\s+/i, '')
    .replace(/^Day of\s+/i, '')
    .trim();
}

export function HomeView({
  nowUtcMs,
  lang,
  onChangeLang,
  heroSlides,
  upcomingTimeline,
  onSelectEvent,
  onNavigate,
  onOpenMonth,
}: HomeViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isProgrammaticScroll = useRef(false);

  const safeIndex = Math.min(activeIndex, Math.max(0, heroSlides.length - 1));
  const totalSlides = heroSlides.length;
  const progressPct = totalSlides > 1 ? (safeIndex / (totalSlides - 1)) * 100 : 100;

  const todayGreg = getTodayBst();
  const bstParts = getBstParts(nowUtcMs);
  const todaySolar = getDhakaSolarTimes(todayGreg);
  const isAfterMaghrib = bstParts.hour * 60 + bstParts.minute >= todaySolar.maghribTotalMinutes;
  const todayHijri = getTodayHijriBst();
  const tonightHijri = isAfterMaghrib ? gregorianToHijri(addGregorianDays(todayGreg, 1)) : todayHijri;
  const todayWeekday = getGregorianWeekday(todayGreg);

  const goToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, nextIdx));
    setActiveIndex(clamped);
    const el = trackRef.current;
    if (el) {
      isProgrammaticScroll.current = true;
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
      window.setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 380);
    }
  };

  // Sync active dot/slider when user swipes horizontally on touch screens
  const handleTrackScroll = () => {
    if (isProgrammaticScroll.current) return;
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIndex && idx >= 0 && idx < totalSlides) {
      setActiveIndex(idx);
    }
  };

  // Keep active quick-jump label gently scrolled into view
  useEffect(() => {
    const chip = chipRefs.current[safeIndex];
    if (chip) {
      chip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [safeIndex]);

  // Keep slide position aligned if window resizes
  useEffect(() => {
    const onResize = () => {
      const el = trackRef.current;
      if (el) {
        el.scrollLeft = safeIndex * el.clientWidth;
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [safeIndex]);

  return (
    <main>
      {/* Hero Countdown Slider: Shows ALL upcoming Islamic countdowns in large display style */}
      <section
        className="relative w-full overflow-hidden bg-[#1D2B27]"
        aria-label="Upcoming Islamic occasions countdown slider"
      >
        {/* Fixed serene dawn mosque photography backdrop */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#233831] via-[#1B2624] to-[#121917]" />
        <img
          src={HERO_IMAGE}
          alt="Serene pre-dawn mosque skyline in Bengal reflected in still water beneath a crescent moon"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1715]/95 via-[#0F1715]/60 to-[#0F1715]/32" />

        {/* Swipeable Full-Width Slides */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="relative z-10 flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
        >
          {heroSlides.map((slide, idx) => {
            const slideCountdown = computeCountdown(
              slide.targetUtcMs,
              slide.endUtcMs,
              nowUtcMs
            );
            const slideCategory = CATEGORY_MAP[slide.category];
            const isFirst = idx === 0;

            return (
              <div
                key={slide.uid}
                className="w-full shrink-0 snap-center flex items-end min-h-[470px] sm:min-h-[520px]"
              >
                <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-8 sm:pb-10">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-white/85">
                      <span>
                        {isFirst
                          ? lang === 'bn'
                            ? 'পরবর্তী প্রধান ইসলামি উপলক্ষ'
                            : 'Next Upcoming Islamic Occasion'
                          : lang === 'bn'
                          ? `আসন্ন উপলক্ষ (${toBengaliDigits(idx + 1)}/${toBengaliDigits(totalSlides)})`
                          : `Upcoming (${idx + 1} of ${totalSlides})`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lang === 'bn' ? slideCategory.nameBn : slideCategory.nameEn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-white font-medium">
                        {lang === 'bn' ? slide.statusLabelBn : slide.statusLabelEn}
                      </span>
                    </div>

                    {lang !== 'bn' &&
                      (isFirst ? (
                        <h1 className="mt-3 sm:mt-4 font-display text-[2.2rem] sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight balance">
                          {slide.titleEn}
                        </h1>
                      ) : (
                        <h2 className="mt-3 sm:mt-4 font-display text-[2.2rem] sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight balance">
                          {slide.titleEn}
                        </h2>
                      ))}
                    {lang !== 'en' && (
                      <p
                        className={`bn-display text-white/95 leading-snug ${
                          lang === 'bn'
                            ? 'mt-3 sm:mt-4 text-[2rem] sm:text-5xl font-semibold'
                            : 'mt-2 text-2xl sm:text-3xl font-medium'
                        }`}
                      >
                        {slide.titleBn}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/90">
                      <span>
                        {lang === 'bn'
                          ? formatHijriRangeBn(slide.hijri, slide.hijriEnd)
                          : formatHijriRangeEn(slide.hijri, slide.hijriEnd)}
                      </span>
                      <span aria-hidden="true" className="text-white/50">·</span>
                      <span>
                        {slide.startsAtMaghrib && slide.eveningStartGregorian
                          ? lang === 'bn'
                            ? `দিবাগত রাত: ${WEEKDAYS_BN[getGregorianWeekday(slide.eveningStartGregorian)]}, ${formatGregorianBn(slide.eveningStartGregorian)} (মাগরিব ${slide.maghribTimeBn}) · দিন: ${formatGregorianBn(slide.gregorian)}`
                            : `Begins eve of ${WEEKDAYS_EN[getGregorianWeekday(slide.eveningStartGregorian)]}, ${formatGregorianEn(slide.eveningStartGregorian, true)} (${slide.maghribTimeEn} BST) · Day: ${formatGregorianEn(slide.gregorian, true)}`
                          : lang === 'bn'
                          ? formatGregorianRangeBn(slide.gregorian, slide.gregorianEnd)
                          : formatGregorianRangeEn(slide.gregorian, slide.gregorianEnd)}
                      </span>
                    </div>

                    {/* Big Live BST Countdown */}
                    <div className="mt-7 sm:mt-8 max-w-xl">
                      <CountdownClock
                        parts={slideCountdown}
                        variant="hero"
                        lang={lang}
                        startsAtMaghrib={slide.startsAtMaghrib}
                        maghribTimeEn={slide.maghribTimeEn}
                        maghribTimeBn={slide.maghribTimeBn}
                      />
                    </div>

                    <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectEvent(slide)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-white text-[#1A1D1B] hover:bg-[#F0EFE9] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{lang === 'bn' ? 'বিস্তারিত ও মতামত নোট' : 'View details & sighting notes'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('calendar')}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-white underline underline-offset-4 hover:text-white/80 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{lang === 'bn' ? 'পূর্ণাঙ্গ হিজরি বর্ষপঞ্জি' : 'Explore 12-month Hijri calendar'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Slide Bar & Quick Event Switcher */}
        <div className="relative z-10 border-t border-white/15 bg-[#0F1715]/60 backdrop-blur-[2px]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
            {/* Scrubber Slide Bar Row */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => goToSlide(safeIndex - 1)}
                disabled={safeIndex === 0}
                aria-label="Previous countdown"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex-1 flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, totalSlides - 1)}
                  step={1}
                  value={safeIndex}
                  onChange={(e) => goToSlide(Number(e.target.value))}
                  aria-label="Slide through all upcoming Islamic countdowns"
                  className="hero-slider w-full"
                  style={{
                    background: `linear-gradient(to right, #FFFFFF ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%)`,
                  }}
                />
                <span className="font-mono text-xs text-white/90 tabular-nums whitespace-nowrap shrink-0">
                  {lang === 'bn'
                    ? `${toBengaliDigits(String(safeIndex + 1).padStart(2, '0'))} / ${toBengaliDigits(totalSlides)}`
                    : `${String(safeIndex + 1).padStart(2, '0')} / ${totalSlides}`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => goToSlide(safeIndex + 1)}
                disabled={safeIndex >= totalSlides - 1}
                aria-label="Next countdown"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Quick-Jump Event Strip */}
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-0.5">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={slide.uid}
                    ref={(el) => {
                      chipRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    className={`relative py-1 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {lang === 'bn' ? shortSlideLabel(slide.titleBn) : shortSlideLabel(slide.titleEn)}
                    {isActive && (
                      <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-white" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Operational Utility Strip: Today in BST + Language Selector */}
      <section className="border-b border-[#E0DDD3] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-mono font-medium text-[#0F4C3A] tabular-nums">
              {lang === 'bn' ? formatBstClockBn(nowUtcMs) : formatBstClock(nowUtcMs)} BST
            </span>
            <span className="text-[#C8C3B8]" aria-hidden="true">|</span>
            <span className="text-[#1A1D1B] font-medium">
              {lang === 'bn' ? formatHijriBn(todayHijri) : formatHijriEn(todayHijri)}
            </span>
            {isAfterMaghrib && (
              <span className="text-xs text-[#7A5C2E] font-medium">
                {lang === 'bn'
                  ? `(মাগরিবের পর: ${formatHijriBn(tonightHijri)} রাত)`
                  : `(After Maghrib ${formatBstTimeShortEn(todaySolar.maghribHour, todaySolar.maghribMinute)}: ${formatHijriEn(tonightHijri)} night)`}
              </span>
            )}
            <span className="text-[#C8C3B8]" aria-hidden="true">·</span>
            <span className="text-[#565B57]">
              {lang === 'bn'
                ? `${WEEKDAYS_BN[todayWeekday]}, ${formatGregorianBn(todayGreg)} · মাগরিব ${formatBstTimeShortBn(todaySolar.maghribHour, todaySolar.maghribMinute)}`
                : `${WEEKDAYS_EN[todayWeekday]}, ${formatGregorianEn(todayGreg)} · Maghrib ${formatBstTimeShortEn(todaySolar.maghribHour, todaySolar.maghribMinute)}`}
            </span>
          </div>

          {/* Interactive Language Control */}
          <div
            className="inline-flex items-center self-start lg:self-auto gap-1 p-1 bg-[#F0EFE9] rounded-md"
            role="group"
            aria-label="Language display mode"
          >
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
                className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === opt.id
                    ? 'bg-white text-[#1A1D1B] shadow-xs'
                    : 'text-[#565B57] hover:text-[#1A1D1B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Immediate Upcoming Events & Live Individual Countdowns */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1A1D1B]/15">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B] balance">
              {lang === 'bn' ? 'আসন্ন ইসলামি উপলক্ষসমূহ' : 'Upcoming Islamic Occasions'}
            </h2>
            <p className="mt-1.5 text-sm text-[#565B57] max-w-2xl">
              {lang === 'bn'
                ? 'প্রধান বার্ষিক দিবস এবং স্বয়ংক্রিয়ভাবে গণনাকৃত সাপ্তাহিক ও মাসিক সুন্নাহ আমল—প্রতিটির জন্য আলাদা লাইভ কাউন্টডাউন।'
                : 'Each upcoming annual occasion and recurring Sunnah observance carries its own live Bangladesh Standard Time countdown.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'সব উপলক্ষ দেখুন' : 'All 8 categories'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#E0DDD3]">
          {upcomingTimeline.map((event) => {
            const cat = CATEGORY_MAP[event.category];
            const parts = computeCountdown(event.targetUtcMs, event.endUtcMs, nowUtcMs);
            return (
              <button
                key={event.uid}
                type="button"
                onClick={() => onSelectEvent(event)}
                className="w-full text-left py-5 px-2 -mx-2 hover:bg-[#F0EFE9]/70 transition-colors rounded-md grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center cursor-pointer group"
              >
                {/* Event Name & Bilingual Metadata */}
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
                  </div>
                  <div className="font-display text-xl sm:text-2xl font-semibold text-[#1A1D1B] group-hover:text-[#0F4C3A] transition-colors leading-snug">
                    {lang === 'bn' ? event.titleBn : event.titleEn}
                  </div>
                  {lang === 'both' && (
                    <div className="bn-text text-sm text-[#565B57] mt-0.5">
                      {event.titleBn}
                    </div>
                  )}
                </div>

                {/* Dual Dates */}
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

                {/* Individual Live Countdown */}
                <div className="md:col-span-3 md:text-right flex md:flex-col items-center md:items-end justify-between gap-2">
                  <CountdownClock
                    parts={parts}
                    variant="compact"
                    lang={lang}
                    startsAtMaghrib={event.startsAtMaghrib}
                  />
                  <span className="text-xs text-[#565B57] group-hover:text-[#0F4C3A] transition-colors">
                    {lang === 'bn' ? 'বিস্তারিত →' : 'Details →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Complete 12-Month Islamic Year Directory */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1A1D1B]/15">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B] balance">
              {lang === 'bn'
                ? `সম্পূর্ণ হিজরি বর্ষ (${toBengaliDigits(todayHijri.year)} হিজরি)`
                : `All Twelve Months · ${todayHijri.year} AH`}
            </h2>
            <p className="mt-1.5 text-sm text-[#565B57] max-w-2xl">
              {lang === 'bn'
                ? 'মুহাররম থেকে জিলহজ পর্যন্ত ১২টি ইসলামি মাসের গুরুত্বপূর্ণ তারিখ, রোজা ও ঐতিহাসিক ঘটনা দেখতে যেকোনো মাসে ক্লিক করুন।'
                : 'Select any lunar month from Muharram to Dhu al-Hijjah to inspect daily dual dates, recurring fasts, and confirmed or estimated status.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'পূর্ণ বর্ষপঞ্জি' : 'Open full calendar'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 border-t border-[#E0DDD3]">
          {HIJRI_MONTHS.map((m) => {
            const isCurrent = m.number === todayHijri.month;
            return (
              <button
                key={m.number}
                type="button"
                onClick={() => onOpenMonth(todayHijri.year, m.number)}
                className="text-left py-5 border-b border-[#E0DDD3] hover:bg-[#F0EFE9]/60 px-2 -mx-2 rounded-sm transition-colors cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#565B57]">
                    <span className="font-mono tabular-nums">
                      {lang === 'bn' ? toBengaliDigits(String(m.number).padStart(2, '0')) : String(m.number).padStart(2, '0')}
                      {m.isSacred ? (lang === 'bn' ? ' · সম্মানিত মাস' : ' · Sacred Month') : ''}
                    </span>
                    {isCurrent && (
                      <span className="text-[#0F4C3A] font-medium">
                        {lang === 'bn' ? 'চলমান মাস' : 'Current Month'}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-semibold text-[#1A1D1B] group-hover:text-[#0F4C3A] transition-colors">
                      {lang === 'bn' ? m.nameBn : m.nameEn}
                    </h3>
                    <span className="text-lg text-[#565B57] font-serif" dir="rtl" lang="ar">
                      {m.nameAr}
                    </span>
                  </div>
                  {lang === 'both' && (
                    <div className="bn-text text-sm text-[#565B57] mt-0.5">{m.nameBn}</div>
                  )}
                </div>
                <p className="mt-2.5 text-xs text-[#565B57]">
                  {lang === 'bn' ? m.highlightBn : m.highlightEn}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Feature Trio with Bespoke Archival Photography */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          <article className="flex flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#E6E4DC]">
              <img
                src={ALMANAC_IMAGE}
                alt="Antique brass astrolabe beside an emerald linen almanac on limestone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="pt-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-[#565B57]">Methodology · Bangladesh</div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D1B]">
                  Confirmed vs. Estimated Lunar Dates
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#565B57]">
                  Future Hijri months remain marked estimated until sunset crescent sighting is
                  announced by the National Moon Sighting Committee of Bangladesh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('traditions')}
                className="mt-4 self-start text-sm font-medium text-[#0F4C3A] underline underline-offset-4 hover:text-[#0B3B2D] cursor-pointer"
              >
                Read moon-sighting guide
              </button>
            </div>
          </article>

          <article className="flex flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#E6E4DC]">
              <img
                src={COURTYARD_IMAGE}
                alt="Symmetrical limestone mosque courtyard arches bathed in morning light"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="pt-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-[#565B57]">Weekly &amp; Monthly Rhythm</div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D1B]">
                  Recurring Sunnah Observances
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#565B57]">
                  Automatically calculated Mondays and Thursdays, Ayyam al-Beed (13th–15th),
                  Jumu’ah Fridays, and new-month starts—respecting Eid and Tashriq rules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('recurring')}
                className="mt-4 self-start text-sm font-medium text-[#0F4C3A] underline underline-offset-4 hover:text-[#0B3B2D] cursor-pointer"
              >
                View recurring schedule
              </button>
            </div>
          </article>

          <article className="flex flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#E6E4DC]">
              <img
                src={ARCH_IMAGE}
                alt="Pointed stone archway framing a slender twilight crescent moon"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="pt-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-[#565B57]">Scholarly Transparency</div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D1B]">
                  Respecting Differing Traditions
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#565B57]">
                  Events with varied scholarly reports or regional customs—including odd nights of
                  Laylatul Qadr, Arafah alignment, and Shab-e-Barat—are clearly explained.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('traditions')}
                className="mt-4 self-start text-sm font-medium text-[#0F4C3A] underline underline-offset-4 hover:text-[#0B3B2D] cursor-pointer"
              >
                Explore tradition notes
              </button>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
