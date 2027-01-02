import { useEffect, useMemo, useState } from 'react';
import { LanguageMode, ResolvedEvent } from './types/islamic';
import { getTodayHijriBst } from './lib/hijriCalendar';
import {
  getNextMajorUpcomingEvent,
  getUpcomingAnnualEvents,
  getUpcomingRecurringEvents,
} from './lib/eventResolver';
import { Header, ActiveTab } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { YearCalendarView } from './components/YearCalendarView';
import { EventsExplorerView } from './components/EventsExplorerView';
import { RecurringView } from './components/RecurringView';
import { TraditionsView } from './components/TraditionsView';
import { QuranView } from './components/QuranView';
import { EventDetailDrawer } from './components/EventDetailDrawer';

const LANG_STORAGE_KEY = 'islamic-time-bd-lang';

function readStoredLang(): LanguageMode {
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'both' || raw === 'en' || raw === 'bn') return raw;
  } catch {
    // ignore storage restrictions
  }
  return 'both';
}

export default function App() {
  const initialHijri = useMemo(() => getTodayHijriBst(), []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [lang, setLang] = useState<LanguageMode>(readStoredLang);
  const [nowUtcMs, setNowUtcMs] = useState<number>(() => Date.now());
  const [selectedYear, setSelectedYear] = useState<number>(initialHijri.year);
  const [selectedMonth, setSelectedMonth] = useState<number>(initialHijri.month);
  const [inspectedEvent, setInspectedEvent] = useState<ResolvedEvent | null>(null);

  // Live 1-second tick for Bangladesh Standard Time (UTC+6) clock and all individual countdowns
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowUtcMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleChangeLang = (mode: LanguageMode) => {
    setLang(mode);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  };

  // Recompute rolling events whenever the BST day rolls over (keyed on current hour bucket)
  const dayBucket = Math.floor((nowUtcMs + 6 * 3600 * 1000) / 86_400_000);

  const annualUpcoming = useMemo(() => getUpcomingAnnualEvents(nowUtcMs), [dayBucket]);
  const recurringUpcoming = useMemo(
    () =>
      getUpcomingRecurringEvents(120, {
        mondayThursday: 8,
        ayyamAlBeed: 9,
        jumuah: 5,
        firstOfMonth: 4,
      }),
    [dayBucket]
  );

  const nextMajorEvent = useMemo(() => getNextMajorUpcomingEvent(nowUtcMs), [dayBucket]);

  // Curated immediate homepage timeline: blend next upcoming annual occasions + earliest recurring days
  const upcomingTimeline = useMemo(() => {
    const nonHeroAnnual = annualUpcoming
      .filter((e) => e.uid !== nextMajorEvent.uid && e.endUtcMs > nowUtcMs)
      .slice(0, 6);
    const soonRecurring = recurringUpcoming
      .filter((e) => e.endUtcMs > nowUtcMs)
      .slice(0, 4);
    return [...nonHeroAnnual, ...soonRecurring]
      .sort((a, b) => a.targetUtcMs - b.targetUtcMs)
      .slice(0, 8);
  }, [annualUpcoming, recurringUpcoming, nextMajorEvent.uid, dayBucket]);

  // Dedicated Slide Bar: রোজা ও রমজান (Ramadan & Fasting only)
  const ramadanSlides = useMemo(() => {
    const ids = new Set([
      'ramadan-start',
      'battle-of-badr',
      'conquest-of-makkah',
      'laylatul-qadr-21',
      'laylatul-qadr-23',
      'laylatul-qadr-25',
      'jumuatul-wida-note',
      'laylatul-qadr-27',
      'laylatul-qadr-29',
      'six-days-shawwal',
      'tasua-ashura',
      'day-of-ashura',
      'ashura-eleventh',
    ]);
    return annualUpcoming
      .filter((e) => e.endUtcMs > nowUtcMs && ids.has(e.templateId))
      .sort((a, b) => a.targetUtcMs - b.targetUtcMs);
  }, [annualUpcoming, dayBucket]);

  // Dedicated Slide Bar: ঈদ ও আনন্দ উৎসব (Eid al-Fitr, Eid al-Adha, Arafah & Hajj only)
  const eidSlides = useMemo(() => {
    const ids = new Set([
      'eid-al-fitr',
      'first-ten-dhul-hijjah',
      'day-of-tarwiyah',
      'day-of-arafah',
      'eid-al-adha',
      'days-of-tashriq',
    ]);
    return annualUpcoming
      .filter((e) => e.endUtcMs > nowUtcMs && ids.has(e.templateId))
      .sort((a, b) => a.targetUtcMs - b.targetUtcMs);
  }, [annualUpcoming, dayBucket]);

  // Top Hero Slider: Starts automatically on the next upcoming major Islamic occasion
  const majorSlides = useMemo(() => {
    const activeMajor = annualUpcoming
      .filter((e) => e.endUtcMs > nowUtcMs && e.significance === 'major')
      .sort((a, b) => a.targetUtcMs - b.targetUtcMs);
    const others = activeMajor.filter((e) => e.uid !== nextMajorEvent.uid);
    return [nextMajorEvent, ...others];
  }, [annualUpcoming, nextMajorEvent, dayBucket]);

  // Minor & Recurring Slide Bar: Mon/Thu, Ayyam al-Beed, Jumu'ah, Month Starts & Minor Historical/Cultural
  const minorSlides = useMemo(() => {
    const excludeFromMinor = new Set([
      'six-days-shawwal',
      'tasua-ashura',
      'ashura-eleventh',
      'laylatul-qadr-23',
      'laylatul-qadr-25',
      'laylatul-qadr-29',
      'day-of-tarwiyah',
      'days-of-tashriq',
      'conquest-of-makkah',
      'jumuatul-wida-note',
    ]);
    const activeMinorAnnual = annualUpcoming.filter(
      (e) =>
        e.endUtcMs > nowUtcMs &&
        e.significance === 'minor' &&
        !excludeFromMinor.has(e.templateId)
    );
    const soonRecurring = recurringUpcoming.filter((e) => e.endUtcMs > nowUtcMs).slice(0, 9);
    return [...soonRecurring, ...activeMinorAnnual]
      .sort((a, b) => a.targetUtcMs - b.targetUtcMs)
      .slice(0, 18);
  }, [annualUpcoming, recurringUpcoming, dayBucket]);

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToday = () => {
    const current = getTodayHijriBst();
    setSelectedYear(current.year);
    setSelectedMonth(current.month);
    setActiveTab('calendar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMonth = (hijriYear: number, hijriMonth: number) => {
    setSelectedYear(hijriYear);
    setSelectedMonth(hijriMonth);
    setActiveTab('calendar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F5] text-[#1A1D1B]">
      <Header
        activeTab={activeTab}
        lang={lang}
        onNavigate={handleNavigate}
        onJumpToday={handleJumpToday}
      />

      <div className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            nowUtcMs={nowUtcMs}
            lang={lang}
            onChangeLang={handleChangeLang}
            majorSlides={majorSlides}
            ramadanSlides={ramadanSlides}
            eidSlides={eidSlides}
            minorSlides={minorSlides}
            upcomingTimeline={upcomingTimeline}
            onSelectEvent={setInspectedEvent}
            onNavigate={handleNavigate}
            onOpenMonth={handleOpenMonth}
          />
        )}

        {activeTab === 'calendar' && (
          <YearCalendarView
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onChangeYear={setSelectedYear}
            onChangeMonth={setSelectedMonth}
            nowUtcMs={nowUtcMs}
            lang={lang}
            onChangeLang={handleChangeLang}
            onSelectEvent={setInspectedEvent}
          />
        )}

        {activeTab === 'events' && (
          <EventsExplorerView
            annualUpcoming={annualUpcoming}
            recurringUpcoming={recurringUpcoming}
            nowUtcMs={nowUtcMs}
            lang={lang}
            onChangeLang={handleChangeLang}
            onSelectEvent={setInspectedEvent}
          />
        )}

        {activeTab === 'recurring' && (
          <RecurringView
            nowUtcMs={nowUtcMs}
            dayBucket={dayBucket}
            lang={lang}
            onChangeLang={handleChangeLang}
            onSelectEvent={setInspectedEvent}
          />
        )}

        {activeTab === 'traditions' && (
          <TraditionsView lang={lang} onChangeLang={handleChangeLang} />
        )}

        {activeTab === 'quran' && (
          <QuranView lang={lang} onChangeLang={handleChangeLang} />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />

      <EventDetailDrawer
        event={inspectedEvent}
        nowUtcMs={nowUtcMs}
        lang={lang}
        onClose={() => setInspectedEvent(null)}
        onOpenMonth={handleOpenMonth}
      />
    </div>
  );
}
