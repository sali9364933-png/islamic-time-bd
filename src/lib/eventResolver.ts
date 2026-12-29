import { CalendarDayCell, GregorianDate, HijriDate, IslamicEventTemplate, ResolvedEvent } from '../types/islamic';
import { ISLAMIC_EVENT_TEMPLATES } from '../data/islamicEvents';
import {
  addGregorianDays,
  bstToUtcMs,
  formatBstTimeShortBn,
  formatBstTimeShortEn,
  getDhakaSolarTimes,
  getGregorianWeekday,
  getTodayBst,
  gregKey,
  toBengaliDigits,
} from './bstTime';
import {
  buildMonthGridCells,
  getHijriMonthInfo,
  getHijriMonthLength,
  getLunarDateStatus,
  getTodayHijriBst,
  gregorianToHijri,
  hijriToGregorian,
} from './hijriCalendar';

function findLastWeekdayOfHijriMonth(
  hijriYear: number,
  hijriMonth: number,
  targetWeekday: number // 0=Sun .. 3=Wed .. 5=Fri
): number {
  const len = getHijriMonthLength(hijriYear, hijriMonth);
  for (let d = len; d >= 1; d--) {
    const g = hijriToGregorian({ year: hijriYear, month: hijriMonth, day: d });
    if (getGregorianWeekday(g) === targetWeekday) {
      return d;
    }
  }
  return len;
}

function buildStatusLabels(
  dateStatus: 'confirmed' | 'estimated',
  isRecurringSolar: boolean
): { statusLabelEn: string; statusLabelBn: string } {
  if (isRecurringSolar) {
    return {
      statusLabelEn: 'Confirmed · Weekly Cycle',
      statusLabelBn: 'নিশ্চিত · সাপ্তাহিক চক্র',
    };
  }
  if (dateStatus === 'confirmed') {
    return {
      statusLabelEn: 'Observed · Entered Month',
      statusLabelBn: 'পর্যবেক্ষিত · চলমান/বিগত মাস',
    };
  }
  return {
    statusLabelEn: 'Estimated · Pending Moon Sighting',
    statusLabelBn: 'আনুমানিক · চাঁদ দেখার ওপর নির্ভরশীল',
  };
}

function resolveTemplateForYear(
  template: IslamicEventTemplate,
  hijriYear: number,
  todayHijri: HijriDate
): ResolvedEvent {
  // Dynamically resolve weekday-anchored observances so Wednesday/Friday never lands on the wrong weekday
  let effectiveDay = template.hijriDay;
  if (template.id === 'akhiri-chahar-shamba-note') {
    effectiveDay = findLastWeekdayOfHijriMonth(hijriYear, template.hijriMonth, 3); // Wednesday
  } else if (template.id === 'jumuatul-wida-note') {
    effectiveDay = findLastWeekdayOfHijriMonth(hijriYear, template.hijriMonth, 5); // Friday
  }

  const startHijri: HijriDate = {
    year: hijriYear,
    month: template.hijriMonth,
    day: effectiveDay,
  };
  const startGreg: GregorianDate = hijriToGregorian(startHijri);

  const hasRange = Boolean(template.endHijriDay && template.endHijriDay > effectiveDay);
  const endHijri: HijriDate | undefined = hasRange
    ? { year: hijriYear, month: template.hijriMonth, day: template.endHijriDay! }
    : undefined;
  const endGreg: GregorianDate | undefined = endHijri ? hijriToGregorian(endHijri) : undefined;

  // Special nights in Islam begin at accurate Dhaka Maghrib (sunset) of the preceding civil date
  // and conclude at Fajr (dawn) of the listed Hijri day.
  let targetUtcMs: number;
  let endUtcMs: number;
  let eveningStartGregorian: GregorianDate | undefined;
  let maghribTimeEn: string | undefined;
  let maghribTimeBn: string | undefined;

  if (template.startsAtMaghrib) {
    const prevEvening = addGregorianDays(startGreg, -1);
    const prevSolar = getDhakaSolarTimes(prevEvening);
    const daySolar = getDhakaSolarTimes(startGreg);

    eveningStartGregorian = prevEvening;
    maghribTimeEn = formatBstTimeShortEn(prevSolar.maghribHour, prevSolar.maghribMinute);
    maghribTimeBn = formatBstTimeShortBn(prevSolar.maghribHour, prevSolar.maghribMinute);

    targetUtcMs = bstToUtcMs(
      prevEvening.year,
      prevEvening.month,
      prevEvening.day,
      prevSolar.maghribHour,
      prevSolar.maghribMinute,
      0
    );
    endUtcMs = bstToUtcMs(
      startGreg.year,
      startGreg.month,
      startGreg.day,
      daySolar.fajrHour,
      daySolar.fajrMinute,
      0
    );
  } else {
    targetUtcMs = bstToUtcMs(startGreg.year, startGreg.month, startGreg.day, 0, 0, 0);
    const finishGreg = endGreg ? addGregorianDays(endGreg, 1) : addGregorianDays(startGreg, 1);
    endUtcMs = bstToUtcMs(finishGreg.year, finishGreg.month, finishGreg.day, 0, 0, 0);
  }

  const dateStatus = getLunarDateStatus(startHijri, todayHijri);
  const { statusLabelEn, statusLabelBn } = buildStatusLabels(dateStatus, false);

  return {
    uid: `${template.id}-${hijriYear}`,
    templateId: template.id,
    titleEn: template.titleEn,
    titleBn: template.titleBn,
    category: template.category,
    significance: template.significance,
    consensus: template.consensus,
    startsAtMaghrib: template.startsAtMaghrib,
    hijri: startHijri,
    hijriEnd: endHijri,
    gregorian: startGreg,
    gregorianEnd: endGreg,
    eveningStartGregorian,
    maghribTimeEn,
    maghribTimeBn,
    targetUtcMs,
    endUtcMs,
    dateStatus,
    statusLabelEn,
    statusLabelBn,
    isRecurring: false,
    summaryEn: template.summaryEn,
    summaryBn: template.summaryBn,
    practicesEn: template.practicesEn,
    practicesBn: template.practicesBn,
    differencesNoteEn: template.differencesNoteEn,
    differencesNoteBn: template.differencesNoteBn,
    fastingNote: template.fastingNote,
  };
}

/**
 * Returns all annual events for a specific Hijri year.
 */
export function getAnnualEventsForHijriYear(hijriYear: number): ResolvedEvent[] {
  const todayHijri = getTodayHijriBst();
  return ISLAMIC_EVENT_TEMPLATES.map((tpl) => resolveTemplateForYear(tpl, hijriYear, todayHijri)).sort(
    (a, b) => a.targetUtcMs - b.targetUtcMs
  );
}

/**
 * Returns upcoming annual events over a rolling horizon (current year + next year).
 */
export function getUpcomingAnnualEvents(nowUtcMs: number = Date.now()): ResolvedEvent[] {
  const todayHijri = getTodayHijriBst();
  const years = [todayHijri.year, todayHijri.year + 1];
  const all = years.flatMap((y) =>
    ISLAMIC_EVENT_TEMPLATES.map((tpl) => resolveTemplateForYear(tpl, y, todayHijri))
  );

  // Deduplicate by templateId keeping the earliest event that hasn't ended yet
  const byTemplate = new Map<string, ResolvedEvent>();
  for (const ev of all) {
    if (ev.endUtcMs <= nowUtcMs) continue;
    const prev = byTemplate.get(ev.templateId);
    if (!prev || ev.targetUtcMs < prev.targetUtcMs) {
      byTemplate.set(ev.templateId, ev);
    }
  }

  return Array.from(byTemplate.values()).sort((a, b) => a.targetUtcMs - b.targetUtcMs);
}

function isProhibitedFastDay(h: HijriDate): boolean {
  if (h.month === 10 && h.day === 1) return true; // Eid al-Fitr
  if (h.month === 12 && h.day >= 10 && h.day <= 13) return true; // Eid al-Adha + Tashriq
  return false;
}

function isRamadanDay(h: HijriDate): boolean {
  return h.month === 9;
}

/**
 * Automatically calculates recurring Islamic occasions forward from today in BST.
 * Covers: Mondays & Thursdays, Ayyam al-Beed (13th, 14th, 15th), Jumu'ah, and First of Hijri Month.
 */
export function getUpcomingRecurringEvents(
  daysAhead = 95,
  limits?: { mondayThursday?: number; ayyamAlBeed?: number; jumuah?: number; firstOfMonth?: number }
): ResolvedEvent[] {
  const todayBst = getTodayBst();
  const todayHijri = getTodayHijriBst();
  const results: ResolvedEvent[] = [];

  const counts = {
    monday_thursday: 0,
    ayyam_al_beed: 0,
    jumuah: 0,
    first_of_month: 0,
  };

  const maxCounts = {
    monday_thursday: limits?.mondayThursday ?? 10,
    ayyam_al_beed: limits?.ayyamAlBeed ?? 9,
    jumuah: limits?.jumuah ?? 6,
    first_of_month: limits?.firstOfMonth ?? 4,
  };

  for (let i = 0; i <= daysAhead; i++) {
    const greg = addGregorianDays(todayBst, i);
    const weekday = getGregorianWeekday(greg);
    const hijri = gregorianToHijri(greg);
    const monthInfo = getHijriMonthInfo(hijri.month);
    const targetUtcMs = bstToUtcMs(greg.year, greg.month, greg.day, 0, 0, 0);
    const endUtcMs = bstToUtcMs(
      addGregorianDays(greg, 1).year,
      addGregorianDays(greg, 1).month,
      addGregorianDays(greg, 1).day,
      0,
      0,
      0
    );

    const lunarStatus = getLunarDateStatus(hijri, todayHijri);

    // 1. Mondays & Thursdays (Sunnah voluntary fasting)
    if ((weekday === 1 || weekday === 4) && counts.monday_thursday < maxCounts.monday_thursday) {
      counts.monday_thursday++;
      const isMon = weekday === 1;
      const prohibited = isProhibitedFastDay(hijri);
      const inRamadan = isRamadanDay(hijri);
      const labels = buildStatusLabels('confirmed', true);

      let noteEn = 'Weekly Sunnah voluntary fasting day established by the Prophet ﷺ, as deeds are presented to Allah on Mondays and Thursdays.';
      let noteBn = 'নবী করিম ﷺ-এর নিয়মিত সাপ্তাহিক সুন্নাহ নফল রোজার দিন; এ দুই দিনে বান্দার আমল আল্লাহর দরবারে পেশ করা হয়।';
      if (prohibited) {
        noteEn = 'Note: Although this falls on a Monday/Thursday, fasting is strictly prohibited because it coincides with Eid or the Days of Tashriq.';
        noteBn = 'দ্রষ্টব্য: এটি সোম/বৃহস্পতিবার হলেও ঈদ বা আইয়্যামে তাশরিক হওয়ায় এদিন রোজা রাখা নিষিদ্ধ।';
      } else if (inRamadan) {
        noteEn = 'This falls during Ramadan — obligatory Ramadan fasting replaces separate voluntary fasting intentions.';
        noteBn = 'এটি রমজান মাসের দিন—এসময় ফরজ রোজাই আদায় করতে হবে।';
      }

      results.push({
        uid: `rec-mt-${gregKey(greg)}`,
        templateId: isMon ? 'recurring-monday' : 'recurring-thursday',
        titleEn: isMon ? 'Monday Sunnah Fast' : 'Thursday Sunnah Fast',
        titleBn: isMon ? 'সোমবারের সুন্নাহ রোজা' : 'বৃহস্পতিবারের সুন্নাহ রোজা',
        subtitleEn: prohibited ? 'Fasting Prohibited (Eid / Tashriq)' : inRamadan ? 'Ramadan Obligatory Fast' : 'Weekly Sunnah',
        subtitleBn: prohibited ? 'রোজা নিষিদ্ধ (ঈদ / তাশরিক)' : inRamadan ? 'রমজানের ফরজ রোজা' : 'সাপ্তাহিক সুন্নাহ',
        category: 'sunnah_fasting',
        significance: 'recurring',
        consensus: 'universal',
        hijri,
        gregorian: greg,
        targetUtcMs,
        endUtcMs,
        dateStatus: 'confirmed',
        statusLabelEn: labels.statusLabelEn,
        statusLabelBn: labels.statusLabelBn,
        isRecurring: true,
        recurrenceKind: 'monday_thursday',
        summaryEn: noteEn,
        summaryBn: noteBn,
        practicesEn: prohibited
          ? 'Observe the joy and Takbirat of Eid/Tashriq; do not fast.'
          : inRamadan
          ? 'Observe the obligatory fast of Ramadan with gratitude.'
          : 'Pre-dawn Suhoor, voluntary fast from Fajr to Maghrib, and evening gratitude.',
        practicesBn: prohibited
          ? 'ঈদ ও তাশরিকের আনন্দ ও তাকবির পালন করুন; রোজা রাখবেন না।'
          : inRamadan
          ? 'রমজানের ফরজ রোজা পালন করুন।'
          : 'সাহরি, সুবহে সাদিক থেকে মাগরিব পর্যন্ত নফল রোজা ও দোয়া।',
        fastingNote: prohibited ? 'prohibited' : inRamadan ? 'obligatory' : 'recommended',
      });
    }

    // 2. Jumu'ah (Friday)
    if (weekday === 5 && counts.jumuah < maxCounts.jumuah) {
      counts.jumuah++;
      const labels = buildStatusLabels('confirmed', true);
      results.push({
        uid: `rec-jumuah-${gregKey(greg)}`,
        templateId: 'recurring-jumuah',
        titleEn: hijri.month === 9 && hijri.day >= 23 ? "Jumu'ah (Closing Friday of Ramadan)" : "Jumu'ah (Blessed Friday)",
        titleBn: hijri.month === 9 && hijri.day >= 23 ? 'পবিত্র জুমুআহ (রমজানের শেষার্ধ)' : 'পবিত্র জুমুআহ (শুক্রবার)',
        subtitleEn: 'Weekly Congregational Day',
        subtitleBn: 'সাপ্তাহিক জুমুআর দিন',
        category: 'cultural',
        significance: 'recurring',
        consensus: 'universal',
        hijri,
        gregorian: greg,
        targetUtcMs,
        endUtcMs,
        dateStatus: 'confirmed',
        statusLabelEn: labels.statusLabelEn,
        statusLabelBn: labels.statusLabelBn,
        isRecurring: true,
        recurrenceKind: 'jumuah',
        summaryEn: 'The best day on which the sun rises — a weekly Muslim gathering for congregational Jumu’ah prayer, khutbah, Surah al-Kahf, and abundant salawat.',
        summaryBn: 'সপ্তাহের সর্বশ্রেষ্ঠ দিন—জুমুআর জামাত, খুতবা, সুরা কাহফ তিলাওয়াত ও দরুদ পাঠের বিশেষ দিন।',
        practicesEn: 'Ghusl, clean attire, reciting Surah al-Kahf, arriving early for khutbah, and seeking the accepted hour of du’a before Maghrib.',
        practicesBn: 'গোসল, উত্তম পোশাক, সুরা কাহফ পাঠ, আগেভাগে মসজিদে গমন এবং আসরের পর দোয়া কবুলের সময় অনুসন্ধান।',
      });
    }

    // 3. Ayyam al-Beed (13th, 14th, 15th of each Hijri month)
    if ((hijri.day === 13 || hijri.day === 14 || hijri.day === 15) && counts.ayyam_al_beed < maxCounts.ayyam_al_beed) {
      counts.ayyam_al_beed++;
      const isTashriq13 = hijri.month === 12 && hijri.day === 13;
      const inRamadan = isRamadanDay(hijri);
      const labels = buildStatusLabels(lunarStatus, false);

      results.push({
        uid: `rec-beed-${hijri.year}-${hijri.month}-${hijri.day}`,
        templateId: 'recurring-ayyam-al-beed',
        titleEn: `Ayyam al-Beed — ${hijri.day} ${monthInfo.nameEn}`,
        titleBn: `আইয়্যামে বীয — ${toBengaliDigits(hijri.day)} ${monthInfo.nameBn}`,
        subtitleEn: isTashriq13
          ? 'Fasting Prohibited (Day of Tashriq)'
          : inRamadan
          ? 'Ramadan Days (Obligatory Fast)'
          : 'Monthly White-Day Fast',
        subtitleBn: isTashriq13
          ? 'রোজা নিষিদ্ধ (আইয়্যামে তাশরিক)'
          : inRamadan
          ? 'রমজানের ফরজ রোজা'
          : 'মাসিক সুন্নাহ রোজা',
        category: 'sunnah_fasting',
        significance: 'recurring',
        consensus: 'universal',
        hijri,
        gregorian: greg,
        targetUtcMs,
        endUtcMs,
        dateStatus: lunarStatus,
        statusLabelEn: labels.statusLabelEn,
        statusLabelBn: labels.statusLabelBn,
        isRecurring: true,
        recurrenceKind: 'ayyam_al_beed',
        summaryEn: isTashriq13
          ? 'Exception in Islamic jurisprudence: Although 13 Dhu al-Hijjah falls on the 13th lunar day, fasting is strictly prohibited because it is a Day of Tashriq. Fasting can instead be done on the 14th, 15th, and 16th.'
          : inRamadan
          ? 'The 13th–15th of Ramadan are already covered by the obligatory daily fast of Ramadan.'
          : 'One of the three “White Days” (full-moon days) of each Hijri month. Fasting these three days carries the reward of perpetual fasting.',
        summaryBn: isTashriq13
          ? 'ফিকহি ব্যতিক্রম: ১৩ জিলহজ আইয়্যামে তাশরিক হওয়ায় এদিন রোজা রাখা নিষিদ্ধ। বিকল্প হিসেবে ১৪, ১৫ ও ১৬ জিলহজ রাখা যেতে পারে।'
          : inRamadan
          ? 'রমজান মাসে ১৩–১৫ তারিখে ফরজ রোজাই পালিত হয়।'
          : 'প্রতিটি হিজরি মাসের পূর্ণিমার তিনটি দিন (১৩, ১৪ ও ১৫)। এ তিন দিন নফল রোজা রাখা অত্যন্ত ফজিলতপূর্ণ সুন্নাহ।',
        practicesEn: isTashriq13
          ? 'Recite Takbirat Tashriq and abstain from fasting.'
          : inRamadan
          ? 'Continue obligatory Ramadan fasting and nightly worship.'
          : 'Voluntary daytime fast on the 13th, 14th, and 15th lunar dates.',
        practicesBn: isTashriq13
          ? 'তাকবিরে তাশরিক পাঠ করুন এবং রোজা রাখা থেকে বিরত থাকুন।'
          : inRamadan
          ? 'রমজানের ফরজ রোজা ও ইবাদত অব্যাহত রাখুন।'
          : 'চান্দ্র মাসের ১৩, ১৪ ও ১৫ তারিখে নফল রোজা পালন করুন।',
        fastingNote: isTashriq13 ? 'prohibited' : inRamadan ? 'obligatory' : 'recommended',
      });
    }

    // 4. First Day of Each Hijri Month (Monthly renewal)
    if (hijri.day === 1 && counts.first_of_month < maxCounts.first_of_month) {
      counts.first_of_month++;
      const labels = buildStatusLabels(lunarStatus, false);
      results.push({
        uid: `rec-first-${hijri.year}-${hijri.month}`,
        templateId: 'recurring-first-month',
        titleEn: `First Day of ${monthInfo.nameEn}`,
        titleBn: `${monthInfo.nameBn} মাসের ১ম দিন`,
        subtitleEn: monthInfo.isSacred ? 'Sacred Lunar Month Begins' : 'Monthly Crescent Renewal',
        subtitleBn: monthInfo.isSacred ? 'সম্মানিত মাসের সূচনা' : 'নতুন চান্দ্র মাসের শুরু',
        category: 'months_new_year',
        significance: 'recurring',
        consensus: 'universal',
        hijri,
        gregorian: greg,
        targetUtcMs,
        endUtcMs,
        dateStatus: lunarStatus,
        statusLabelEn: labels.statusLabelEn,
        statusLabelBn: labels.statusLabelBn,
        isRecurring: true,
        recurrenceKind: 'first_of_month',
        summaryEn: monthInfo.summaryEn,
        summaryBn: monthInfo.summaryBn,
        practicesEn: 'Recite the Prophetic supplication upon sighting a new crescent, asking Allah for peace, faith, safety, and Islam.',
        practicesBn: 'নতুন চাঁদ দেখে শান্তি, ঈমান, নিরাপত্তা ও কল্যাণের মাসনুন দোয়া পাঠ করুন।',
        differencesNoteEn: 'Each new Hijri month in Bangladesh is officially confirmed only after sunset crescent sighting announced by the National Moon Sighting Committee.',
        differencesNoteBn: 'বাংলাদেশে প্রতিটি নতুন হিজরি মাসের সূচনা জাতীয় চাঁদ দেখা কমিটির ঘোষণার মাধ্যমে নিশ্চিত হয়।',
      });
    }
  }

  return results.sort((a, b) => a.targetUtcMs - b.targetUtcMs);
}

/**
 * Enriches all day cells of a Hijri month with both annual events and recurring flags.
 */
export function buildEnrichedMonthCells(hYear: number, hMonth: number): CalendarDayCell[] {
  const cells = buildMonthGridCells(hYear, hMonth);
  const annual = getAnnualEventsForHijriYear(hYear).filter((e) => e.hijri.month === hMonth);

  for (const cell of cells) {
    const dayEvents: ResolvedEvent[] = [];
    for (const ev of annual) {
      const start = ev.hijri.day;
      const end = ev.hijriEnd ? ev.hijriEnd.day : start;
      if (cell.hijri.day >= start && cell.hijri.day <= end) {
        dayEvents.push(ev);
      }
    }
    cell.events = dayEvents;
  }

  return cells;
}

/**
 * Returns the primary "Next Upcoming Islamic Occasion" for the Homepage hero.
 * Prioritizes major upcoming annual Islamic occasions (e.g., Shab-e-Meraj, Shab-e-Barat,
 * Ramadan, Eid al-Fitr, Arafah, Eid al-Adha, Hijri New Year, Ashura, etc.),
 * falling back to next annual event if needed.
 */
export function getNextMajorUpcomingEvent(nowUtcMs: number = Date.now()): ResolvedEvent {
  const upcoming = getUpcomingAnnualEvents(nowUtcMs);
  const major = upcoming.find((e) => e.significance === 'major' && e.targetUtcMs >= nowUtcMs);
  if (major) return major;
  const ongoingMajor = upcoming.find((e) => e.significance === 'major' && e.endUtcMs > nowUtcMs);
  if (ongoingMajor) return ongoingMajor;
  return upcoming[0];
}
