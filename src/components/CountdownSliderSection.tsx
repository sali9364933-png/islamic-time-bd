import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LanguageMode, ResolvedEvent } from '../types/islamic';
import { CATEGORY_MAP } from '../data/islamicEvents';
import {
  computeCountdown,
  formatGregorianBn,
  formatGregorianEn,
  formatGregorianRangeBn,
  formatGregorianRangeEn,
  getGregorianWeekday,
  toBengaliDigits,
  WEEKDAYS_BN,
  WEEKDAYS_EN,
} from '../lib/bstTime';
import { formatHijriRangeBn, formatHijriRangeEn } from '../lib/hijriCalendar';
import { getEventTheme } from '../lib/eventThemes';
import { CountdownClock } from './CountdownClock';
import { ActiveTab } from './Header';

interface CountdownSliderSectionProps {
  slides: ResolvedEvent[];
  nowUtcMs: number;
  lang: LanguageMode;
  variant: 'major' | 'minor';
  sectionLabelEn: string;
  sectionLabelBn: string;
  onSelectEvent: (event: ResolvedEvent) => void;
  onNavigate?: (tab: ActiveTab) => void;
}

function shortSlideLabel(title: string): string {
  return title
    .replace(/\s*\(.*?\)\s*/g, '')
    .replace(/^Odd Night — Seeking\s+/i, '')
    .replace(/^Start of Sacred Month of\s+/i, '')
    .replace(/^Start of\s+/i, '')
    .replace(/^First Day of\s+/i, '')
    .replace(/^Day of the\s+/i, '')
    .replace(/^Day of\s+/i, '')
    .replace(/^Ayyam al-Beed\s*—\s*/i, 'Beed ')
    .replace(/^আইয়্যামে বীয\s*—\s*/i, 'বীয ')
    .trim();
}

export function CountdownSliderSection({
  slides,
  nowUtcMs,
  lang,
  variant,
  sectionLabelEn,
  sectionLabelBn,
  onSelectEvent,
  onNavigate,
}: CountdownSliderSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isProgrammaticScroll = useRef(false);

  const isMajor = variant === 'major';
  const totalSlides = slides.length;
  const safeIndex = Math.min(activeIndex, Math.max(0, totalSlides - 1));
  const activeSlide = slides[safeIndex];
  const activeTheme = activeSlide ? getEventTheme(activeSlide) : null;
  const progressPct = totalSlides > 1 ? (safeIndex / (totalSlides - 1)) * 100 : 100;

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

  const handleTrackScroll = () => {
    if (isProgrammaticScroll.current) return;
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIndex && idx >= 0 && idx < totalSlides) {
      setActiveIndex(idx);
    }
  };

  useEffect(() => {
    const chip = chipRefs.current[safeIndex];
    if (chip && chip.parentElement) {
      const parent = chip.parentElement;
      const targetLeft = chip.offsetLeft - parent.clientWidth / 2 + chip.clientWidth / 2;
      parent.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [safeIndex]);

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

  if (!activeSlide || !activeTheme) return null;

  return (
    <div
      className={
        isMajor
          ? 'relative w-full overflow-hidden'
          : 'relative w-full overflow-hidden rounded-xl border border-[#D8D4C9]'
      }
      style={{ backgroundColor: activeTheme.solidFallback }}
      aria-label={sectionLabelEn}
    >
      {/* Dynamic Theme Backdrop Layer */}
      <img
        key={activeTheme.image}
        src={activeTheme.image}
        alt={activeTheme.imageAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-75 transition-opacity duration-500"
      />
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{ background: activeTheme.gradientBg }}
      />

      {/* Subtle Islamic Geometric 8-Point Star Accent Ornament (pure SVG decoration, no text) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className={`pointer-events-none select-none absolute -right-12 -top-12 ${
          isMajor ? 'w-72 h-72 sm:w-96 sm:h-96' : 'w-56 h-56 sm:w-72 sm:h-72'
        }`}
        style={{ opacity: activeTheme.patternOpacity, color: activeTheme.accentColor }}
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="45" y="45" width="150" height="150" />
          <rect x="45" y="45" width="150" height="150" transform="rotate(45 120 120)" />
          <circle cx="120" cy="120" r="88" />
          <circle cx="120" cy="120" r="62" />
          <rect x="76" y="76" width="88" height="88" transform="rotate(22.5 120 120)" />
          <rect x="76" y="76" width="88" height="88" transform="rotate(-22.5 120 120)" />
        </g>
      </svg>

      {/* Swipeable Full-Width Slide Track */}
      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        className="relative z-10 flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {slides.map((slide, idx) => {
          const slideCountdown = computeCountdown(slide.targetUtcMs, slide.endUtcMs, nowUtcMs);
          const slideCategory = CATEGORY_MAP[slide.category];
          const slideTheme = getEventTheme(slide);
          const isFirstMajor = isMajor && idx === 0;

          return (
            <div
              key={slide.uid}
              className={`w-full shrink-0 snap-center flex items-end ${
                isMajor ? 'min-h-[470px] sm:min-h-[520px]' : 'min-h-[340px] sm:min-h-[375px]'
              }`}
            >
              <div
                className={
                  isMajor
                    ? 'w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-8 sm:pb-10'
                    : 'w-full px-5 sm:px-8 lg:px-10 pt-9 sm:pt-11 pb-7 sm:pb-8'
                }
              >
                <div className="max-w-3xl">
                  {/* Quiet Unboxed Theme & Category Kicker */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-white/85">
                    <span
                      className="font-medium"
                      style={{ color: slideTheme.accentColor }}
                    >
                      {lang === 'bn' ? slideTheme.labelBn : slideTheme.labelEn}
                    </span>
                    <span aria-hidden="true" className="text-white/45">·</span>
                    <span>
                      {lang === 'bn' ? slideCategory.nameBn : slideCategory.nameEn}
                    </span>
                    <span aria-hidden="true" className="text-white/45">·</span>
                    <span className="text-white/95">
                      {lang === 'bn' ? slide.statusLabelBn : slide.statusLabelEn}
                    </span>
                  </div>

                  {/* Display Title */}
                  {lang !== 'bn' &&
                    (isFirstMajor ? (
                      <h1 className="mt-3 sm:mt-4 font-display text-[2.2rem] sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight balance">
                        {slide.titleEn}
                      </h1>
                    ) : (
                      <h2
                        className={`mt-3 font-display font-semibold text-white leading-[1.1] tracking-tight balance ${
                          isMajor
                            ? 'text-[2.1rem] sm:text-5xl lg:text-6xl'
                            : 'text-3xl sm:text-4xl'
                        }`}
                      >
                        {slide.titleEn}
                      </h2>
                    ))}

                  {lang !== 'en' && (
                    <p
                      className={`bn-display text-white/95 leading-snug ${
                        lang === 'bn'
                          ? isMajor
                            ? 'mt-3 sm:mt-4 text-[2rem] sm:text-5xl font-semibold'
                            : 'mt-3 text-2xl sm:text-4xl font-semibold'
                          : isMajor
                          ? 'mt-2 text-2xl sm:text-3xl font-medium'
                          : 'mt-1.5 text-xl sm:text-2xl font-medium'
                      }`}
                    >
                      {slide.titleBn}
                    </p>
                  )}

                  {/* Dual Dates (with Evening Maghrib time on Special Nights) */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-white/90">
                    <span>
                      {lang === 'bn'
                        ? formatHijriRangeBn(slide.hijri, slide.hijriEnd)
                        : formatHijriRangeEn(slide.hijri, slide.hijriEnd)}
                    </span>
                    <span aria-hidden="true" className="text-white/45">·</span>
                    <span>
                      {slide.startsAtMaghrib && slide.eveningStartGregorian
                        ? lang === 'bn'
                          ? `দিবাগত রাত: ${WEEKDAYS_BN[getGregorianWeekday(slide.eveningStartGregorian)]}, ${formatGregorianBn(slide.eveningStartGregorian)} (মাগরিব ${slide.maghribTimeBn}) · দিন: ${formatGregorianBn(slide.gregorian)}`
                          : `Begins eve of ${WEEKDAYS_EN[getGregorianWeekday(slide.eveningStartGregorian)]}, ${formatGregorianEn(slide.eveningStartGregorian, true)} (${slide.maghribTimeEn} BST) · Day: ${formatGregorianEn(slide.gregorian, true)}`
                        : lang === 'bn'
                        ? `${WEEKDAYS_BN[getGregorianWeekday(slide.gregorian)]}, ${formatGregorianRangeBn(slide.gregorian, slide.gregorianEnd)}`
                        : `${WEEKDAYS_EN[getGregorianWeekday(slide.gregorian)]}, ${formatGregorianRangeEn(slide.gregorian, slide.gregorianEnd)}`}
                    </span>
                  </div>

                  {/* Large Live Countdown Clock */}
                  <div className={isMajor ? 'mt-7 sm:mt-8 max-w-xl' : 'mt-6 max-w-lg'}>
                    <CountdownClock
                      parts={slideCountdown}
                      variant={isMajor ? 'hero' : 'minorHero'}
                      lang={lang}
                      startsAtMaghrib={slide.startsAtMaghrib}
                      maghribTimeEn={slide.maghribTimeEn}
                      maghribTimeBn={slide.maghribTimeBn}
                      accentColor={slideTheme.accentColor}
                    />
                  </div>

                  {/* Actions */}
                  <div className={`${isMajor ? 'mt-7 sm:mt-8' : 'mt-6'} flex flex-wrap items-center gap-4`}>
                    <button
                      type="button"
                      onClick={() => onSelectEvent(slide)}
                      className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium bg-white text-[#1A1D1B] hover:bg-[#F0EFE9] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {lang === 'bn'
                          ? 'বিস্তারিত ও মতামত নোট'
                          : isMajor
                          ? 'View details & sighting notes'
                          : 'View observance details'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate(isMajor ? 'calendar' : 'recurring')}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white underline underline-offset-4 hover:text-white/80 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {isMajor
                            ? lang === 'bn'
                              ? 'পূর্ণাঙ্গ হিজরি বর্ষপঞ্জি'
                              : 'Explore 12-month Hijri calendar'
                            : lang === 'bn'
                            ? 'সব নিয়মিত সুন্নাহ আমল'
                            : 'See all recurring schedules'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dedicated Slide Bar Controls */}
      <div
        className="relative z-10 border-t border-white/15 backdrop-blur-[3px] transition-colors duration-500"
        style={{ backgroundColor: activeTheme.controlBarBg }}
      >
        <div
          className={
            isMajor
              ? 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3'
              : 'px-5 sm:px-8 lg:px-10 py-3.5 space-y-2.5'
          }
        >
          {/* Scrubber Bar Row */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => goToSlide(safeIndex - 1)}
              disabled={safeIndex === 0}
              aria-label={`Previous ${isMajor ? 'major' : 'minor'} countdown`}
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
                aria-label={`${sectionLabelEn} slide bar`}
                className="hero-slider w-full"
                style={{
                  background: `linear-gradient(to right, ${activeTheme.accentColor} ${progressPct}%, rgba(255,255,255,0.26) ${progressPct}%)`,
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
              aria-label={`Next ${isMajor ? 'major' : 'minor'} countdown`}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick-Jump Event Strip */}
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="text-[11px] font-medium text-white/55 whitespace-nowrap shrink-0 pr-1 border-r border-white/20">
              {lang === 'bn' ? sectionLabelBn : sectionLabelEn}
            </span>
            {slides.map((slide, idx) => {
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
                    isActive ? 'text-white font-semibold' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {lang === 'bn' ? shortSlideLabel(slide.titleBn) : shortSlideLabel(slide.titleEn)}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 bottom-0 h-[2px]"
                      style={{ backgroundColor: activeTheme.accentColor }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
