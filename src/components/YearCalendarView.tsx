import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarDayCell, LanguageMode, ResolvedEvent } from '../types/islamic';
import {
  computeCountdown,
  formatGregorianBn,
  formatGregorianEn,
  formatGregorianRangeEn,
  GREGORIAN_MONTHS_SHORT_EN,
  toBengaliDigits,
  WEEKDAYS_BN,
  WEEKDAYS_EN,
  WEEKDAYS_SHORT_BN,
  WEEKDAYS_SHORT_EN,
} from '../lib/bstTime';
import {
  formatHijriBn,
  formatHijriEn,
  getHijriMonthInfo,
  getLunarDateStatus,
  getTodayHijriBst,
  HIJRI_MONTHS,
} from '../lib/hijriCalendar';
import { buildEnrichedMonthCells, getAnnualEventsForHijriYear } from '../lib/eventResolver';
import { CATEGORY_MAP } from '../data/islamicEvents';
import { CountdownClock } from './CountdownClock';

interface YearCalendarViewProps {
  selectedYear: number;
  selectedMonth: number;
  onChangeYear: (y: number) => void;
  onChangeMonth: (m: number) => void;
  nowUtcMs: number;
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
  onSelectEvent: (event: ResolvedEvent) => void;
}

export function YearCalendarView({
  selectedYear,
  selectedMonth,
  onChangeYear,
  onChangeMonth,
  nowUtcMs,
  lang,
  onChangeLang,
  onSelectEvent,
}: YearCalendarViewProps) {
  const [viewMode, setViewMode] = useState<'month' | 'year'>('month');
  const [selectedDayNum, setSelectedDayNum] = useState<number | null>(null);

  const todayHijri = getTodayHijriBst();
  const monthInfo = getHijriMonthInfo(selectedMonth);
  const monthCells = useMemo(
    () => buildEnrichedMonthCells(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );
  const yearEvents = useMemo(
    () => getAnnualEventsForHijriYear(selectedYear),
    [selectedYear]
  );

  const activeDayCell: CalendarDayCell | null = useMemo(() => {
    if (selectedDayNum) {
      return monthCells.find((c) => c.hijri.day === selectedDayNum) ?? monthCells[0];
    }
    const todayCell = monthCells.find((c) => c.isTodayBst);
    if (todayCell) return todayCell;
    const firstEventCell = monthCells.find((c) => c.events.length > 0);
    return firstEventCell ?? monthCells[0];
  }, [monthCells, selectedDayNum]);

  const leadingEmptySlots = monthCells[0]?.weekday ?? 0;
  const monthStatus = getLunarDateStatus({ year: selectedYear, month: selectedMonth, day: 1 }, todayHijri);

  const handlePrevMonth = () => {
    setSelectedDayNum(null);
    if (selectedMonth === 1) {
      onChangeYear(selectedYear - 1);
      onChangeMonth(12);
    } else {
      onChangeMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDayNum(null);
    if (selectedMonth === 12) {
      onChangeYear(selectedYear + 1);
      onChangeMonth(1);
    } else {
      onChangeMonth(selectedMonth + 1);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
      {/* Page Heading & Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E0DDD3]">
        <div>
          <div className="text-xs text-[#565B57]">
            Bangladesh Standard Time (UTC+6)
            <span className="mx-2" aria-hidden="true">·</span>
            <span className={monthStatus === 'confirmed' ? 'text-[#0F4C3A] font-medium' : 'text-[#7A5C2E] font-medium'}>
              {monthStatus === 'confirmed'
                ? 'Observed / Entered Lunar Month'
                : 'Estimated (Pending Moon Sighting)'}
            </span>
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1A1D1B] balance">
            {lang === 'bn'
              ? `ইসলামি বর্ষপঞ্জি · ${toBengaliDigits(selectedYear)} হিজরি`
              : `Complete Hijri Year · ${selectedYear} AH`}
          </h1>
          <p className="mt-2 text-sm text-[#565B57] max-w-2xl">
            {lang === 'bn'
              ? 'সকল ১২টি চান্দ্র মাসের গ্রেগোরিয়ান ও হিজরি তারিখ, বার্ষিক উপলক্ষ এবং স্বয়ংক্রিয় সুন্নাহ রোজার দিনসমূহ।'
              : 'All 12 lunar months mapped to Gregorian dates in BST, including annual observances, Mondays & Thursdays, Jumu’ah, and Ayyam al-Beed.'}
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Hijri Year Stepper */}
          <div className="inline-flex items-center border border-[#D4D0C5] rounded-md bg-white">
            <button
              type="button"
              onClick={() => {
                setSelectedDayNum(null);
                onChangeYear(selectedYear - 1);
              }}
              className="px-2.5 py-2 text-[#565B57] hover:text-[#1A1D1B] hover:bg-[#F0EFE9] rounded-l-md cursor-pointer"
              aria-label="Previous Hijri year"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-mono text-xs sm:text-sm font-medium text-[#1A1D1B] tabular-nums whitespace-nowrap">
              {selectedYear} AH
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDayNum(null);
                onChangeYear(selectedYear + 1);
              }}
              className="px-2.5 py-2 text-[#565B57] hover:text-[#1A1D1B] hover:bg-[#F0EFE9] rounded-r-md cursor-pointer"
              aria-label="Next Hijri year"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Month / Full Year Toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#F0EFE9] rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap ${
                viewMode === 'month' ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
              }`}
            >
              Month Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('year')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap ${
                viewMode === 'year' ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
              }`}
            >
              Full Year Index
            </button>
          </div>

          {/* Language Toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#F0EFE9] rounded-md">
            {(
              [
                { id: 'both', label: 'বাং+EN' },
                { id: 'en', label: 'EN' },
                { id: 'bn', label: 'বাং' },
              ] as { id: LanguageMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLang(opt.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${
                  lang === opt.id ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {viewMode === 'month' ? (
        <div className="mt-8">
          {/* 12-Month Horizontal Selector */}
          <div className="flex items-center gap-1 overflow-x-auto pb-3 border-b border-[#E0DDD3]">
            {HIJRI_MONTHS.map((m) => {
              const active = m.number === selectedMonth;
              return (
                <button
                  key={m.number}
                  type="button"
                  onClick={() => {
                    setSelectedDayNum(null);
                    onChangeMonth(m.number);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F4C3A] text-white'
                      : 'text-[#565B57] hover:bg-[#F0EFE9] hover:text-[#1A1D1B]'
                  }`}
                >
                  {lang === 'bn' ? m.nameBn : m.nameEn}
                </button>
              );
            })}
          </div>

          {/* Month Header */}
          <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B]">
                  {lang === 'bn' ? monthInfo.nameBn : monthInfo.nameEn}
                </h2>
                {lang === 'both' && (
                  <span className="bn-display text-xl text-[#0F4C3A]">{monthInfo.nameBn}</span>
                )}
                <span className="font-serif text-2xl text-[#565B57]" dir="rtl" lang="ar">
                  {monthInfo.nameAr}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#565B57] max-w-2xl">
                {lang === 'bn' ? monthInfo.summaryBn : monthInfo.summaryEn}
              </p>
              <div className="mt-2 text-xs text-[#565B57]">
                {monthInfo.isSacred && (
                  <>
                    <span className="text-[#0F4C3A] font-medium">Sacred Month (Ashhur al-Hurum)</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                  </>
                )}
                <span>{monthCells.length} lunar days</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>
                  {formatGregorianRangeEn(
                    monthCells[0].gregorian,
                    monthCells[monthCells.length - 1].gregorian
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#1A1D1B] border border-[#D4D0C5] bg-white hover:bg-[#F0EFE9] rounded-md cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#1A1D1B] border border-[#D4D0C5] bg-white hover:bg-[#F0EFE9] rounded-md cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 2-Column Responsive Layout: Calendar Grid + Day Detail Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Month Grid */}
            <div className="lg:col-span-8 bg-white border border-[#E0DDD3] rounded-md overflow-hidden">
              <div className="grid grid-cols-7 border-b border-[#E0DDD3] bg-[#F0EFE9]/70">
                {(lang === 'bn' ? WEEKDAYS_SHORT_BN : WEEKDAYS_SHORT_EN).map((wd, idx) => (
                  <div
                    key={wd}
                    className={`py-2.5 text-center text-xs font-medium ${
                      idx === 5 ? 'text-[#0F4C3A]' : 'text-[#565B57]'
                    }`}
                  >
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {Array.from({ length: leadingEmptySlots }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="min-h-[82px] sm:min-h-[96px] border-b border-r border-[#EAE7DE] bg-[#F8F8F5]/50"
                  />
                ))}

                {monthCells.map((cell) => {
                  const isSelected = activeDayCell?.hijri.day === cell.hijri.day;
                  const hasMajor = cell.events.some((e) => e.significance === 'major');
                  const hasMinor = cell.events.some((e) => e.significance === 'minor');
                  return (
                    <button
                      key={cell.hijri.day}
                      type="button"
                      onClick={() => setSelectedDayNum(cell.hijri.day)}
                      className={`min-h-[82px] sm:min-h-[96px] p-1.5 sm:p-2 border-b border-r border-[#EAE7DE] text-left flex flex-col justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#EBF2EE] ring-1 ring-inset ring-[#0F4C3A]'
                          : cell.isTodayBst
                          ? 'bg-[#F6F0E4]'
                          : hasMajor
                          ? 'bg-[#0F4C3A]/[0.04] hover:bg-[#0F4C3A]/[0.08]'
                          : 'hover:bg-[#F8F8F5]'
                      }`}
                    >
                      <div className="w-full flex items-start justify-between gap-1">
                        <span
                          className={`font-mono text-sm sm:text-base font-medium tabular-nums leading-none ${
                            cell.isTodayBst || isSelected ? 'text-[#0F4C3A]' : 'text-[#1A1D1B]'
                          }`}
                        >
                          {lang === 'bn' ? toBengaliDigits(cell.hijri.day) : cell.hijri.day}
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-[#565B57] font-mono tabular-nums leading-none">
                          {cell.gregorian.day}{' '}
                          <span className="hidden sm:inline">
                            {GREGORIAN_MONTHS_SHORT_EN[cell.gregorian.month - 1]}
                          </span>
                        </span>
                      </div>

                      <div className="mt-1 space-y-0.5 text-[10px] leading-tight">
                        {cell.isTodayBst && (
                          <div className="font-semibold text-[#7A5C2E] truncate">Today</div>
                        )}
                        {hasMajor && (
                          <div className="font-semibold text-[#0F4C3A] truncate">
                            {lang === 'bn'
                              ? cell.events.find((e) => e.significance === 'major')?.titleBn.split('(')[0]
                              : cell.events.find((e) => e.significance === 'major')?.titleEn.split('(')[0]}
                          </div>
                        )}
                        {!hasMajor && hasMinor && (
                          <div className="font-medium text-[#1A1D1B] truncate">
                            {lang === 'bn'
                              ? cell.events[0].titleBn.split('(')[0]
                              : cell.events[0].titleEn.split('(')[0]}
                          </div>
                        )}
                        {cell.isAyyamAlBeed && (
                          <div className={cell.isAyyamAlBeedFastingAllowed ? 'text-[#0F4C3A]/85 truncate' : 'text-[#8B2E24] truncate'}>
                            {cell.isAyyamAlBeedFastingAllowed ? 'Beed' : 'No fast'}
                          </div>
                        )}
                        {!cell.isAyyamAlBeed && (cell.isMonday || cell.isThursday) && !hasMajor && (
                          <div className="text-[#565B57] truncate">
                            {cell.isMonday ? 'Mon fast' : 'Thu fast'}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Clean Typographic Legend */}
              <div className="px-4 py-3 bg-[#F8F8F5] text-xs text-[#565B57] flex flex-wrap gap-x-4 gap-y-1">
                <span><strong className="text-[#0F4C3A] font-medium">Beed</strong> = Ayyam al-Beed (13th–15th)</span>
                <span><strong className="text-[#1A1D1B] font-medium">Mon/Thu fast</strong> = Weekly Sunnah</span>
                <span><strong className="text-[#7A5C2E] font-medium">Today</strong> = Current BST date</span>
                <span><strong className="text-[#8B2E24] font-medium">No fast</strong> = Eid / Tashriq</span>
              </div>
            </div>

            {/* Selected Day Inspector */}
            <aside className="lg:col-span-4 border-t-2 border-[#0F4C3A] pt-5">
              {activeDayCell && (
                <div>
                  <div className="text-xs text-[#565B57]">
                    {lang === 'bn' ? WEEKDAYS_BN[activeDayCell.weekday] : WEEKDAYS_EN[activeDayCell.weekday]}
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className={activeDayCell.dateStatus === 'confirmed' ? 'text-[#0F4C3A] font-medium' : 'text-[#7A5C2E] font-medium'}>
                      {activeDayCell.dateStatus === 'confirmed' ? 'Observed' : 'Estimated'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-3xl font-semibold text-[#1A1D1B]">
                    {lang === 'bn' ? formatHijriBn(activeDayCell.hijri) : formatHijriEn(activeDayCell.hijri)}
                  </h3>
                  <div className="mt-1 text-sm text-[#565B57]">
                    {lang !== 'bn' && <div>{formatGregorianEn(activeDayCell.gregorian)}</div>}
                    {lang !== 'en' && <div className="bn-text">{formatGregorianBn(activeDayCell.gregorian)}</div>}
                  </div>

                  {/* Annual Events on this day */}
                  <div className="mt-6">
                    <div className="text-xs font-semibold text-[#1A1D1B] tracking-wide pb-2 border-b border-[#E0DDD3]">
                      Islamic Occasions on This Day
                    </div>
                    {activeDayCell.events.length === 0 ? (
                      <p className="py-3 text-sm text-[#565B57]">
                        No major annual occasion is scheduled on this Hijri date.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E0DDD3]">
                        {activeDayCell.events.map((ev) => {
                          const cat = CATEGORY_MAP[ev.category];
                          const cd = computeCountdown(ev.targetUtcMs, ev.endUtcMs, nowUtcMs);
                          return (
                            <button
                              key={ev.uid}
                              type="button"
                              onClick={() => onSelectEvent(ev)}
                              className="w-full text-left py-3 hover:bg-[#F0EFE9]/60 px-2 -mx-2 rounded-sm transition-colors cursor-pointer"
                            >
                              <div className="text-xs text-[#565B57]">
                                {lang === 'bn' ? cat.nameBn : cat.nameEn}
                              </div>
                              <div className="mt-0.5 font-display text-xl font-semibold text-[#1A1D1B]">
                                {lang === 'bn' ? ev.titleBn : ev.titleEn}
                              </div>
                              {lang === 'both' && (
                                <div className="bn-text text-xs text-[#565B57]">{ev.titleBn}</div>
                              )}
                              <div className="mt-1.5">
                                <CountdownClock parts={cd} variant="compact" lang={lang} />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Automatic Recurring Observances on this day */}
                  <div className="mt-6">
                    <div className="text-xs font-semibold text-[#1A1D1B] tracking-wide pb-2 border-b border-[#E0DDD3]">
                      Recurring Sunnah &amp; Lunar Notes
                    </div>
                    <ul className="divide-y divide-[#E0DDD3] text-sm">
                      {activeDayCell.isFirstOfMonth && (
                        <li className="py-2.5 text-[#1A1D1B]">
                          First day of {monthInfo.nameEn} — recite the new-crescent du’a.
                        </li>
                      )}
                      {activeDayCell.isFriday && (
                        <li className="py-2.5 text-[#0F4C3A] font-medium">
                          Jumu’ah (Friday) — congregational prayer, Surah al-Kahf, salawat.
                        </li>
                      )}
                      {activeDayCell.isAyyamAlBeed && (
                        <li className="py-2.5">
                          <span className={activeDayCell.isAyyamAlBeedFastingAllowed ? 'text-[#0F4C3A] font-medium' : 'text-[#8B2E24] font-medium'}>
                            Ayyam al-Beed ({activeDayCell.hijri.day} {monthInfo.nameEn})
                          </span>
                          <p className="text-xs text-[#565B57] mt-0.5">
                            {activeDayCell.isAyyamAlBeedFastingAllowed
                              ? activeDayCell.hijri.month === 9
                                ? 'Falls inside Ramadan — covered by obligatory fast.'
                                : 'Recommended monthly “White Day” voluntary fast.'
                              : 'Exception: Fasting prohibited on 13 Dhu al-Hijjah (Day of Tashriq).'}
                          </p>
                        </li>
                      )}
                      {(activeDayCell.isMonday || activeDayCell.isThursday) && (
                        <li className="py-2.5">
                          <span className="text-[#1A1D1B] font-medium">
                            {activeDayCell.isMonday ? 'Monday' : 'Thursday'} Sunnah Fast Day
                          </span>
                          <p className="text-xs text-[#565B57] mt-0.5">
                            {activeDayCell.hijri.month === 9
                              ? 'Obligatory Ramadan fast replaces voluntary fast.'
                              : (activeDayCell.hijri.month === 10 && activeDayCell.hijri.day === 1) ||
                                (activeDayCell.hijri.month === 12 &&
                                  activeDayCell.hijri.day >= 10 &&
                                  activeDayCell.hijri.day <= 13)
                              ? 'Fasting prohibited because it coincides with Eid / Tashriq.'
                              : 'Weekly Sunnah voluntary fast.'}
                          </p>
                        </li>
                      )}
                      {!activeDayCell.isFirstOfMonth &&
                        !activeDayCell.isFriday &&
                        !activeDayCell.isAyyamAlBeed &&
                        !activeDayCell.isMonday &&
                        !activeDayCell.isThursday && (
                          <li className="py-2.5 text-[#565B57]">
                            Regular lunar day of {monthInfo.nameEn}. General dhikr and optional good deeds.
                          </li>
                        )}
                    </ul>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      ) : (
        /* Full 12-Month Year Index */
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
          {HIJRI_MONTHS.map((m) => {
            const evs = yearEvents.filter((e) => e.hijri.month === m.number);
            const mStatus = getLunarDateStatus({ year: selectedYear, month: m.number, day: 1 }, todayHijri);
            return (
              <section key={m.number} className="border-t border-[#1A1D1B]/20 pt-4">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeMonth(m.number);
                        setViewMode('month');
                        setSelectedDayNum(null);
                      }}
                      className="font-display text-2xl font-semibold text-[#1A1D1B] hover:text-[#0F4C3A] transition-colors cursor-pointer text-left"
                    >
                      {String(m.number).padStart(2, '0')}. {lang === 'bn' ? m.nameBn : m.nameEn}
                    </button>
                    <div className="text-xs text-[#565B57] mt-0.5">
                      {lang === 'both' && <span>{m.nameBn} · </span>}
                      {m.isSacred && <span className="text-[#0F4C3A] font-medium">Sacred Month · </span>}
                      <span className={mStatus === 'confirmed' ? 'text-[#0F4C3A]' : 'text-[#7A5C2E]'}>
                        {mStatus === 'confirmed' ? 'Observed' : 'Estimated'}
                      </span>
                    </div>
                  </div>
                  <span className="font-serif text-xl text-[#565B57]" dir="rtl" lang="ar">
                    {m.nameAr}
                  </span>
                </div>

                <ul className="mt-4 divide-y divide-[#E0DDD3] text-sm">
                  {evs.map((ev) => (
                    <li key={ev.uid}>
                      <button
                        type="button"
                        onClick={() => onSelectEvent(ev)}
                        className="w-full py-2.5 flex items-start justify-between gap-4 text-left hover:bg-[#F0EFE9]/60 px-2 -mx-2 rounded-sm transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-medium text-[#1A1D1B]">
                            {lang === 'bn' ? ev.titleBn : ev.titleEn}
                          </div>
                          {lang === 'both' && (
                            <div className="bn-text text-xs text-[#565B57]">{ev.titleBn}</div>
                          )}
                        </div>
                        <div className="text-right shrink-0 font-mono text-xs tabular-nums text-[#565B57]">
                          <div className="text-[#0F4C3A] font-medium">
                            {ev.hijri.day}
                            {ev.hijriEnd ? `–${ev.hijriEnd.day}` : ''} {m.nameEn.slice(0, 3)}
                          </div>
                          <div>{formatGregorianRangeEn(ev.gregorian, ev.gregorianEnd)}</div>
                        </div>
                      </button>
                    </li>
                  ))}
                  <li className="py-2 text-xs text-[#565B57]">
                    Recurring: Ayyam al-Beed (13th–15th{m.number === 12 ? ', fast 14–15 only' : ''}) · Mondays &amp; Thursdays · Jumu’ah
                  </li>
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
