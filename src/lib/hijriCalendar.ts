import { CalendarDayCell, DateStatus, GregorianDate, HijriDate, HijriMonthInfo } from '../types/islamic';
import {
  addGregorianDays,
  compareGregorian,
  getGregorianWeekday,
  getTodayBst,
  isSameGregorian,
  toBengaliDigits,
} from './bstTime';

/**
 * Bangladesh National Moon Sighting Committee calibration offset relative to
 * astronomical Umm al-Qura calendar.
 *
 * Traditionally in South Asia / Bangladesh, the crescent is often sighted one
 * evening after Makkah/Umm al-Qura astronomical conjunction estimates.
 * Setting BD_SIGHTING_OFFSET_DAYS = 1 means Gregorian date `g` maps to the
 * Umm al-Qura lunar day of `g - 1`. Actual future month starts in Bangladesh
 * are ALWAYS marked "Estimated" until officially announced by moon sighting.
 */
export const BD_SIGHTING_OFFSET_DAYS = 1;

export const HIJRI_MONTHS: HijriMonthInfo[] = [
  {
    number: 1,
    nameEn: 'Muharram',
    nameBn: 'মুহাররম',
    nameAr: 'المحرّم',
    isSacred: true,
    typicalDays: '30',
    summaryEn: 'The first month of the Islamic year and one of the four sacred months (Ashhur al-Hurum). Notable for the Hijri New Year and the fast of Ashura on the 10th.',
    summaryBn: 'ইসলামি বর্ষপঞ্জির প্রথম মাস এবং চারটি সম্মানিত মাসের (আশহুরুল হুরুম) একটি। হিজরি নববর্ষ ও ১০ মুহাররম আশুরার রোজার জন্য বিশেষভাবে তাৎপর্যপূর্ণ।',
    highlightEn: 'Hijri New Year & Day of Ashura',
    highlightBn: 'হিজরি নববর্ষ ও পবিত্র আশুরা',
  },
  {
    number: 2,
    nameEn: 'Safar',
    nameBn: 'সফর',
    nameAr: 'صفر',
    isSacred: false,
    typicalDays: '29',
    summaryEn: 'The second lunar month. Islam explicitly rejected pre-Islamic omens surrounding Safar, affirming that all times belong to Allah alone.',
    summaryBn: 'ইসলামি বর্ষের দ্বিতীয় মাস। ইসলাম জাহিলি যুগের সফর মাসসংক্রান্ত সব কুসংস্কার বাতিল করে ঘোষণা করেছে যে সকল সময়ই আল্লাহর দান।',
    highlightEn: 'Ayyam al-Beed & Sunnah Fasts',
    highlightBn: 'আইয়্যামে বীয ও সুন্নাহ রোজা',
  },
  {
    number: 3,
    nameEn: "Rabi' al-Awwal",
    nameBn: 'রবিউল আউয়াল',
    nameAr: 'ربيع الأوّل',
    isSacred: false,
    typicalDays: '30',
    summaryEn: 'Remembered across Muslim history as the month of the Prophet Muhammad’s ﷺ birth, his Hijrah arrival in Madinah, and his passing.',
    summaryBn: 'ইসলামের ইতিহাসে নবী মুহাম্মদ ﷺ-এর জন্ম, মদিনায় হিজরতের আগমন এবং ইন্তিকালের মাস হিসেবে স্মরণীয়।',
    highlightEn: 'Hijrah Arrival & Sirah Remembrance',
    highlightBn: 'মদিনায় হিজরত ও সীরাত স্মরণ',
  },
  {
    number: 4,
    nameEn: "Rabi' al-Thani",
    nameBn: 'রবিউস সানি',
    nameAr: 'ربيع الآخر',
    isSacred: false,
    typicalDays: '29',
    summaryEn: 'The fourth Islamic month, observed with regular weekly and monthly Sunnah fasting. In South Asia, the 11th is culturally commemorated by some communities.',
    summaryBn: 'ইসলামি বর্ষের চতুর্থ মাস। নিয়মিত সাপ্তাহিক ও মাসিক সুন্নাহ আমলের পাশাপাশি দক্ষিণ এশিয়ার কিছু সমাজে ১১ তারিখ সাংস্কৃতিকভাবে স্মরণ করা হয়।',
    highlightEn: 'Ayyam al-Beed & Cultural Remembrance',
    highlightBn: 'আইয়্যামে বীয ও সাংস্কৃতিক স্মরণ',
  },
  {
    number: 5,
    nameEn: 'Jumada al-Ula',
    nameBn: 'জমাদিউল আউয়াল',
    nameAr: 'جمادى الأولى',
    isSacred: false,
    typicalDays: '30',
    summaryEn: 'The fifth lunar month, preserving the memory of several key early Islamic historical milestones alongside steady Sunnah observances.',
    summaryBn: 'পঞ্চম চান্দ্র মাস। নিয়মিত সুন্নাহ ইবাদতের পাশাপাশি ইসলামের প্রাথমিক যুগের কয়েকটি ঐতিহাসিক ঘটনার স্মৃতি বহন করে।',
    highlightEn: 'Early Islamic History & Sunnah Fasts',
    highlightBn: 'ঐতিহাসিক স্মরণ ও সুন্নাহ রোজা',
  },
  {
    number: 6,
    nameEn: 'Jumada al-Thani',
    nameBn: 'জমাদিউস সানি',
    nameAr: 'جمادى الآخرة',
    isSacred: false,
    typicalDays: '29',
    summaryEn: 'The sixth Islamic month, marking the mid-point of the Hijri calendar before the spiritually elevated months of Rajab, Sha’ban, and Ramadan.',
    summaryBn: 'হিজরি বর্ষের ষষ্ঠ মাস এবং বছরের মধ্যভাগ—যা রজব, শাবান ও রমজানের প্রস্তুতির পূর্ববর্তী শান্ত সময়।',
    highlightEn: 'Mid-Year Reflection & Fasting Days',
    highlightBn: 'মধ্য-বর্ষের আত্মপর্যালোচনা ও রোজা',
  },
  {
    number: 7,
    nameEn: 'Rajab',
    nameBn: 'রজব',
    nameAr: 'رجب',
    isSacred: true,
    typicalDays: '30',
    summaryEn: 'One of the four sacred months and traditionally regarded as the opening doorway of the Ramadan season. The 27th is widely associated with the Night Journey (Isra’ & Mi’raj).',
    summaryBn: 'চারটি সম্মানিত মাসের অন্যতম এবং রমজানের প্রস্তুতির সূচনা-মাস। ২৭ রজব শবে মেরাজ (ইসরা ও মেরাজ) হিসেবে ব্যাপকভাবে স্মরণ করা হয়।',
    highlightEn: 'Sacred Month & Isra’ wal-Mi’raj',
    highlightBn: 'সম্মানিত মাস ও শবে মেরাজ',
  },
  {
    number: 8,
    nameEn: "Sha'ban",
    nameBn: 'শাবান',
    nameAr: 'شعبان',
    isSacred: false,
    typicalDays: '29',
    summaryEn: 'The month preceding Ramadan, in which the Prophet ﷺ fasted more frequently than any other non-Ramadan month. Includes the mid-Sha’ban night (15th).',
    summaryBn: 'রমজানের ঠিক পূর্ববর্তী মাস। নবী ﷺ রমজানের বাইরে এ মাসে সবচেয়ে বেশি নফল রোজা রাখতেন। ১৫ শাবান (শবে বরাত) এ মাসের উল্লেখযোগ্য রজনী।',
    highlightEn: 'Ramadan Preparation & 15 Sha’ban',
    highlightBn: 'রমজান প্রস্তুতি ও শবে বরাত',
  },
  {
    number: 9,
    nameEn: 'Ramadan',
    nameBn: 'রমজান',
    nameAr: 'رمضان',
    isSacred: false,
    typicalDays: '30',
    summaryEn: 'The ninth and most blessed month, in which the Qur’an was revealed. Obligatory daily fasting, nightly Tarawih, charity, and seeking Laylatul Qadr define the month.',
    summaryBn: 'কুরআন নাযিলের মহিমান্বিত নবম মাস। ফরজ রোজা, তারাবিহ, দান-সদকা, ইতিকাফ এবং শেষ দশকের বিজোড় রাতে লাইলাতুল কদর অন্বেষণের মাস।',
    highlightEn: 'Obligatory Fasting & Laylatul Qadr',
    highlightBn: 'ফরজ রোজা ও লাইলাতুল কদর',
  },
  {
    number: 10,
    nameEn: 'Shawwal',
    nameBn: 'শাওয়াল',
    nameAr: 'شوّال',
    isSacred: false,
    typicalDays: '29',
    summaryEn: 'Opens with the joyous celebration of Eid al-Fitr on the 1st. Fasting any six days during Shawwal carries immense Sunnah reward.',
    summaryBn: '১ শাওয়াল পবিত্র ঈদুল ফিতরের মাধ্যমে শুরু হয়। এ মাসে যেকোনো ছয়টি নফল রোজা রাখা অত্যন্ত ফজিলতপূর্ণ সুন্নাহ আমল।',
    highlightEn: 'Eid al-Fitr & Six Days of Shawwal',
    highlightBn: 'ঈদুল ফিতর ও শাওয়ালের ৬ রোজা',
  },
  {
    number: 11,
    nameEn: "Dhu al-Qi'dah",
    nameBn: 'জিলকদ',
    nameAr: 'ذو القعدة',
    isSacred: true,
    typicalDays: '30',
    summaryEn: 'The eleventh month, one of the four sacred months and the second of the Hajj season months (Ashhur al-Hajj).',
    summaryBn: 'চারটি সম্মানিত মাসের একটি এবং হজের মৌসুমের অন্যতম মাস। এ সময় মুসলিম বিশ্ব হজের প্রস্তুতি গ্রহণ করে।',
    highlightEn: 'Sacred Month & Hajj Season',
    highlightBn: 'সম্মানিত মাস ও হজের প্রস্তুতি',
  },
  {
    number: 12,
    nameEn: 'Dhu al-Hijjah',
    nameBn: 'জিলহজ',
    nameAr: 'ذو الحجّة',
    isSacred: true,
    typicalDays: '29–30',
    summaryEn: 'The final sacred month encompassing the Hajj pilgrimage, the best ten days of the year, the Day of Arafah, Eid al-Adha, Qurbani, and the Days of Tashriq.',
    summaryBn: 'বছরের শেষ সম্মানিত মাস। এতে বছরের শ্রেষ্ঠ দশ দিন, পবিত্র হজ, আরাফার দিন, ঈদুল আজহা, কুরবানি এবং আইয়্যামে তাশরিক অন্তর্ভুক্ত।',
    highlightEn: 'Hajj, Day of Arafah & Eid al-Adha',
    highlightBn: 'হজ, আরাফার দিন ও ঈদুল আজহা',
  },
];

export function getHijriMonthInfo(monthNumber: number): HijriMonthInfo {
  return HIJRI_MONTHS[(monthNumber - 1 + 12) % 12];
}

// Memoized Intl formatter for Umm al-Qura calendar (forced Latin numerals for all browser locales)
let umalquraFormatter: Intl.DateTimeFormat | null = null;
try {
  umalquraFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });
} catch {
  umalquraFormatter = null;
}

/**
 * Tabular Kuwaiti Islamic calendar fallback in case an older runtime lacks islamic-umalqura.
 */
function gregorianToHijriTabular(g: GregorianDate): HijriDate {
  const jd =
    Math.floor((1461 * (g.year + 4800 + Math.floor((g.month - 14) / 12))) / 4) +
    Math.floor((367 * (g.month - 2 - 12 * Math.floor((g.month - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((g.year + 4900 + Math.floor((g.month - 14) / 12)) / 100)) / 4) +
    g.day -
    32075;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

function gregorianToHijriRaw(g: GregorianDate): HijriDate {
  if (!umalquraFormatter) {
    return gregorianToHijriTabular(g);
  }
  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day, 12, 0, 0));
  const parts = umalquraFormatter.formatToParts(dt);
  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return gregorianToHijriTabular(g);
  }
  return { year, month, day };
}

/**
 * Converts a Gregorian calendar date in Bangladesh to its corresponding
 * Hijri date (applying the standard Bangladesh crescent-sighting offset).
 */
export function gregorianToHijri(g: GregorianDate): HijriDate {
  const shifted = addGregorianDays(g, -BD_SIGHTING_OFFSET_DAYS);
  return gregorianToHijriRaw(shifted);
}

export function compareHijri(a: HijriDate, b: HijriDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function getTodayHijriBst(): HijriDate {
  return gregorianToHijri(getTodayBst());
}

const hijriToGregCache = new Map<string, GregorianDate>();

/**
 * Converts a Bangladesh-calibrated Hijri date back to its exact Gregorian date.
 * Uses cached fast search around the approximate Gregorian day.
 */
export function hijriToGregorian(h: HijriDate): GregorianDate {
  const key = `${h.year}-${h.month}-${h.day}`;
  const cached = hijriToGregCache.get(key);
  if (cached) return cached;

  // Approximate Gregorian year/day offset from Hijri epoch
  const approxDays = Math.round((h.year - 1) * 354.36706 + (h.month - 1) * 29.53059 + (h.day - 1));
  const approxGreg = addGregorianDays({ year: 622, month: 7, day: 16 }, approxDays + BD_SIGHTING_OFFSET_DAYS);

  // Search within ±15 days for exact match
  for (let delta = -15; delta <= 15; delta++) {
    const candidate = addGregorianDays(approxGreg, delta);
    const ch = gregorianToHijri(candidate);
    if (ch.year === h.year && ch.month === h.month && ch.day === h.day) {
      hijriToGregCache.set(key, candidate);
      return candidate;
    }
  }

  hijriToGregCache.set(key, approxGreg);
  return approxGreg;
}

/**
 * Returns the exact length (29 or 30 days) of a Hijri month in the calibrated engine.
 */
export function getHijriMonthLength(hYear: number, hMonth: number): number {
  const day29Greg = hijriToGregorian({ year: hYear, month: hMonth, day: 29 });
  const day30Candidate = addGregorianDays(day29Greg, 1);
  const check = gregorianToHijri(day30Candidate);
  return check.year === hYear && check.month === hMonth && check.day === 30 ? 30 : 29;
}

/**
 * Honest Bangladesh moon-sighting status rule:
 * - Lunar months prior to or equal to the current Hijri month in BST are labeled
 *   'confirmed' (already entered / observed month).
 * - Upcoming future Hijri lunar months whose new crescent has not yet been sighted
 *   by the Bangladesh National Moon Sighting Committee are ALWAYS labeled 'estimated'.
 */
export function getLunarDateStatus(hDate: HijriDate, todayHijri: HijriDate = getTodayHijriBst()): DateStatus {
  if (hDate.year < todayHijri.year) return 'confirmed';
  if (hDate.year === todayHijri.year && hDate.month <= todayHijri.month) return 'confirmed';
  return 'estimated';
}

export function formatHijriEn(h: HijriDate): string {
  const info = getHijriMonthInfo(h.month);
  return `${h.day} ${info.nameEn} ${h.year} AH`;
}

export function formatHijriBn(h: HijriDate): string {
  const info = getHijriMonthInfo(h.month);
  return `${toBengaliDigits(h.day)} ${info.nameBn} ${toBengaliDigits(h.year)} হিজরি`;
}

export function formatHijriRangeEn(start: HijriDate, end?: HijriDate): string {
  if (!end || (start.year === end.year && start.month === end.month && start.day === end.day)) {
    return formatHijriEn(start);
  }
  const info = getHijriMonthInfo(start.month);
  if (start.year === end.year && start.month === end.month) {
    return `${start.day}–${end.day} ${info.nameEn} ${start.year} AH`;
  }
  return `${formatHijriEn(start)} – ${formatHijriEn(end)}`;
}

export function formatHijriRangeBn(start: HijriDate, end?: HijriDate): string {
  if (!end || (start.year === end.year && start.month === end.month && start.day === end.day)) {
    return formatHijriBn(start);
  }
  const info = getHijriMonthInfo(start.month);
  if (start.year === end.year && start.month === end.month) {
    return `${toBengaliDigits(start.day)}–${toBengaliDigits(end.day)} ${info.nameBn} ${toBengaliDigits(
      start.year
    )} হিজরি`;
  }
  return `${formatHijriBn(start)} – ${formatHijriBn(end)}`;
}

export function buildMonthGridCells(hYear: number, hMonth: number): CalendarDayCell[] {
  const todayBst = getTodayBst();
  const todayHijri = getTodayHijriBst();
  const length = getHijriMonthLength(hYear, hMonth);
  const startGreg = hijriToGregorian({ year: hYear, month: hMonth, day: 1 });
  const status = getLunarDateStatus({ year: hYear, month: hMonth, day: 1 }, todayHijri);

  const cells: CalendarDayCell[] = [];
  for (let d = 1; d <= length; d++) {
    const greg = addGregorianDays(startGreg, d - 1);
    const weekday = getGregorianWeekday(greg);
    const isAyyamAlBeed = d === 13 || d === 14 || d === 15;
    // Fiqh rule: fasting is prohibited on 13 Dhu al-Hijjah (Days of Tashriq)
    const isAyyamAlBeedFastingAllowed = isAyyamAlBeed && !(hMonth === 12 && d === 13);

    cells.push({
      hijri: { year: hYear, month: hMonth, day: d },
      gregorian: greg,
      weekday,
      isTodayBst: isSameGregorian(greg, todayBst),
      isPastBst: compareGregorian(greg, todayBst) < 0,
      isMonday: weekday === 1,
      isThursday: weekday === 4,
      isFriday: weekday === 5,
      isAyyamAlBeed,
      isAyyamAlBeedFastingAllowed,
      isFirstOfMonth: d === 1,
      events: [],
      dateStatus: status,
    });
  }
  return cells;
}
