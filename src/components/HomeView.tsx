import { ArrowRight, BookOpen } from 'lucide-react';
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
import { CountdownSliderSection } from './CountdownSliderSection';
import { ActiveTab } from './Header';

interface HomeViewProps {
  nowUtcMs: number;
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
  majorSlides: ResolvedEvent[];
  ramadanSlides: ResolvedEvent[];
  eidSlides: ResolvedEvent[];
  minorSlides: ResolvedEvent[];
  upcomingTimeline: ResolvedEvent[];
  onSelectEvent: (event: ResolvedEvent) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenMonth: (hijriYear: number, hijriMonth: number) => void;
}

const ALMANAC_IMAGE = '/src/assets/images/almanac_manuscript_1798538905829.jpg';
const COURTYARD_IMAGE = '/src/assets/images/mosque_courtyard_1798538905125.jpg';
const ARCH_IMAGE = '/src/assets/images/twilight_crescent_arch_1798538906231.jpg';

export function HomeView({
  nowUtcMs,
  lang,
  onChangeLang,
  majorSlides,
  ramadanSlides,
  eidSlides,
  minorSlides,
  upcomingTimeline,
  onSelectEvent,
  onNavigate,
  onOpenMonth,
}: HomeViewProps) {
  const todayGreg = getTodayBst();
  const bstParts = getBstParts(nowUtcMs);
  const todaySolar = getDhakaSolarTimes(todayGreg);
  const isAfterMaghrib = bstParts.hour * 60 + bstParts.minute >= todaySolar.maghribTotalMinutes;
  const todayHijri = getTodayHijriBst();
  const tonightHijri = isAfterMaghrib ? gregorianToHijri(addGregorianDays(todayGreg, 1)) : todayHijri;
  const todayWeekday = getGregorianWeekday(todayGreg);

  return (
    <main>
      {/* Top Priority: Dedicated Separated Slide Bars — রোজা (Roza / Ramadan) & ঈদ (Eid & Qurbani) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 pb-10 sm:pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1A1D1B] leading-tight balance">
              {lang === 'bn'
                ? 'রোজা ও ঈদ — আলাদা থিমভিত্তিক স্লাইডার'
                : 'Ramadan & Eid — Live Countdowns'}
            </h1>
            <p className="mt-1 text-sm text-[#565B57] max-w-2xl leading-relaxed">
              {lang === 'bn'
                ? 'মাহে রমজান ও রোজার জন্য আলাদা নৈশ লণ্ঠন থিম এবং ঈদুল ফিতর ও ঈদুল আজহার জন্য আলাদা ঈদ উৎসব থিম।'
                : 'Roza (Ramadan, Laylatul Qadr & fasting) and Eid (Eid al-Fitr, Arafah & Eid al-Adha) each have their own slide bar and visual theme in BST.'}{' '}
              <span className="inline-block bg-[#EBF2EE] text-[#0F4C3A] font-semibold px-2 py-0.5 rounded-sm">
                This Website powered by Safiul Islam.
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'সকল বিভাগ দেখুন' : 'Browse all categories'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Dedicated Roza / Ramadan Slider */}
          <div className="flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-2.5">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1A1D1B]">
                {lang === 'bn' ? 'রোজা ও রমজান' : 'Roza & Ramadan'}
              </h2>
              <span className="text-xs text-[#565B57]">
                {lang === 'bn' ? 'রমজান, কদর ও নফল রোজা' : 'Fasting & Laylatul Qadr'}
              </span>
            </div>
            <div className="flex-1">
              <CountdownSliderSection
                slides={ramadanSlides}
                nowUtcMs={nowUtcMs}
                lang={lang}
                variant="split"
                sectionLabelEn="Roza & Ramadan"
                sectionLabelBn="রোজা ও রমজান"
                onSelectEvent={onSelectEvent}
              />
            </div>
          </div>

          {/* Dedicated Eid Celebrations Slider */}
          <div className="flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-2.5">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1A1D1B]">
                {lang === 'bn' ? 'ঈদ ও কুরবানি' : 'Eid & Qurbani'}
              </h2>
              <span className="text-xs text-[#565B57]">
                {lang === 'bn' ? 'ঈদুল ফিতর, আরাফা ও ঈদুল আজহা' : 'Eid al-Fitr, Arafah & Eid al-Adha'}
              </span>
            </div>
            <div className="flex-1">
              <CountdownSliderSection
                slides={eidSlides}
                nowUtcMs={nowUtcMs}
                lang={lang}
                variant="split"
                sectionLabelEn="Eid & Qurbani"
                sectionLabelBn="ঈদ ও কুরবানি"
                onSelectEvent={onSelectEvent}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Operational Utility Strip: Today in BST + Language Selector */}
      <section className="border-y border-[#E0DDD3] bg-white">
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

      {/* Complete 30-Para Quran Sharif Entry Strip with Right-Side Reading Button */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-[#E0DDD3] rounded-md px-5 py-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#565B57] flex flex-wrap items-center gap-x-2">
              <span className="text-[#0F4C3A] font-medium">
                {lang === 'bn' ? 'আল-কুরআনুল কারীম' : 'Al-Quran Al-Kareem'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'সম্পূর্ণ ৩০ পারা ও ১১৪ সূরা' : 'Complete 30 Paras · 114 Surahs'}</span>
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B]">
              {lang === 'bn'
                ? '৩০ পারা সম্পূর্ণ কুরআন শরীফ'
                : 'Read the Complete 30-Para Quran Sharif'}
            </h2>
            <p className="mt-1 text-sm text-[#565B57]">
              {lang === 'bn'
                ? 'স্পষ্ট উসমানি আরবি হরফ, বাংলা ও ইংরেজি অনুবাদ, আয়াত বুকমার্ক এবং খতম অগ্রগতি ট্র্যাকারসহ।'
                : 'Uthmani Arabic script with Bengali & English translations, ayah bookmarks, and reading progress.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('quran')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C3A]"
          >
            <BookOpen className="w-4 h-4" />
            <span>{lang === 'en' ? 'Read Quran' : 'কুরআন পড়ুন'}</span>
          </button>
        </div>
      </section>

      {/* Next Upcoming Major Islamic Occasion Slider */}
      <section aria-label="Major Islamic Events Slider" className="pt-10 sm:pt-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B] balance">
            {lang === 'bn'
              ? 'পরবর্তী প্রধান ইসলামি উপলক্ষসমূহ'
              : 'All Major Upcoming Occasions'}
          </h2>
          <p className="mt-1 text-sm text-[#565B57]">
            {lang === 'bn'
              ? 'শবে মেরাজ, শবে বরাত, হিজরি নববর্ষ, আশুরা ও অন্যান্য প্রধান দিবসসমূহ।'
              : 'Starting with the very next major Islamic occasion in Bangladesh Standard Time.'}
          </p>
        </div>
        <CountdownSliderSection
          slides={majorSlides}
          nowUtcMs={nowUtcMs}
          lang={lang}
          variant="major"
          sectionLabelEn="Major Events"
          sectionLabelBn="বড় উপলক্ষসমূহ"
          onSelectEvent={onSelectEvent}
          onNavigate={onNavigate}
        />
      </section>

      {/* Slide Bar 3: Minor, Recurring & Sunnah Events (Mon/Thu, Ayyam al-Beed, Jumu'ah, Historical, Monthly) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B] balance">
              {lang === 'bn'
                ? 'ছোট ও নিয়মিত ইসলামি উপলক্ষসমূহ'
                : 'Minor & Recurring Observances'}
            </h2>
            <p className="mt-1 text-sm text-[#565B57] max-w-2xl">
              {lang === 'bn'
                ? 'সোমবার ও বৃহস্পতিবারের রোজা, আইয়্যামে বীয, জুমুআহ, নতুন মাসের সূচনা এবং ছোট ঐতিহাসিক ও সাংস্কৃতিক উপলক্ষগুলোর আলাদা থিমভিত্তিক স্লাইড বার।'
                : 'Slide through weekly Sunnah fasts, Ayyam al-Beed, Jumu’ah, new Hijri month starts, historical dates, and cultural observances—each with its own theme and live countdown.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('recurring')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'পূর্ণ তালিকা' : 'Full recurring schedule'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <CountdownSliderSection
          slides={minorSlides}
          nowUtcMs={nowUtcMs}
          lang={lang}
          variant="minor"
          sectionLabelEn="Minor & Recurring"
          sectionLabelBn="ছোট ও নিয়মিত"
          onSelectEvent={onSelectEvent}
          onNavigate={onNavigate}
        />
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
