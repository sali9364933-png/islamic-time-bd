import { CountdownParts, GregorianDate } from '../types/islamic';

// Bangladesh Standard Time is fixed at UTC+6 year-round (no daylight saving time)
export const BST_OFFSET_MS = 6 * 60 * 60 * 1000;

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)] ?? d);
}

export interface BstDateTimeParts {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
  hour: number; // 0–23
  minute: number; // 0–59
  second: number; // 0–59
  weekday: number; // 0=Sun .. 6=Sat
}

/**
 * Returns the wall-clock components in Bangladesh Standard Time (UTC+6)
 * for any UTC epoch timestamp.
 */
export function getBstParts(utcMs: number = Date.now()): BstDateTimeParts {
  const shifted = new Date(utcMs + BST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
    weekday: shifted.getUTCDay(),
  };
}

export function getTodayBst(): GregorianDate {
  const parts = getBstParts(Date.now());
  return { year: parts.year, month: parts.month, day: parts.day };
}

/**
 * Converts a Bangladesh Standard Time wall-clock date/time (UTC+6)
 * into its exact UTC epoch millisecond timestamp.
 */
export function bstToUtcMs(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): number {
  return Date.UTC(year, month - 1, day, hour, minute, second) - BST_OFFSET_MS;
}

export function addGregorianDays(date: GregorianDate, days: number): GregorianDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function getGregorianWeekday(date: GregorianDate): number {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
}

export function compareGregorian(a: GregorianDate, b: GregorianDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function isSameGregorian(a: GregorianDate, b: GregorianDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function gregKey(date: GregorianDate): string {
  return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

export const GREGORIAN_MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const GREGORIAN_MONTHS_SHORT_EN = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const GREGORIAN_MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

export const WEEKDAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export const WEEKDAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const WEEKDAYS_BN = [
  'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার',
];

export const WEEKDAYS_SHORT_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

export function formatGregorianEn(date: GregorianDate, short = false): string {
  const m = short
    ? GREGORIAN_MONTHS_SHORT_EN[date.month - 1]
    : GREGORIAN_MONTHS_EN[date.month - 1];
  return `${date.day} ${m} ${date.year}`;
}

export function formatGregorianBn(date: GregorianDate): string {
  const m = GREGORIAN_MONTHS_BN[date.month - 1];
  return `${toBengaliDigits(date.day)} ${m} ${toBengaliDigits(date.year)}`;
}

export function formatGregorianRangeEn(start: GregorianDate, end?: GregorianDate): string {
  if (!end || isSameGregorian(start, end)) return formatGregorianEn(start, true);
  if (start.year === end.year && start.month === end.month) {
    return `${start.day}–${end.day} ${GREGORIAN_MONTHS_SHORT_EN[start.month - 1]} ${start.year}`;
  }
  return `${formatGregorianEn(start, true)} – ${formatGregorianEn(end, true)}`;
}

export function formatGregorianRangeBn(start: GregorianDate, end?: GregorianDate): string {
  if (!end || isSameGregorian(start, end)) return formatGregorianBn(start);
  if (start.year === end.year && start.month === end.month) {
    return `${toBengaliDigits(start.day)}–${toBengaliDigits(end.day)} ${
      GREGORIAN_MONTHS_BN[start.month - 1]
    } ${toBengaliDigits(start.year)}`;
  }
  return `${formatGregorianBn(start)} – ${formatGregorianBn(end)}`;
}

export function getBengaliPeriod(hour24: number): string {
  if (hour24 < 4) return 'রাত';
  if (hour24 < 6) return 'ভোর';
  if (hour24 < 12) return 'সকাল';
  if (hour24 < 16) return 'দুপুর';
  if (hour24 < 18) return 'বিকাল';
  if (hour24 < 20) return 'সন্ধ্যা';
  return 'রাত';
}

export function formatBstClock(utcMs: number): string {
  const p = getBstParts(utcMs);
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  const period = p.hour >= 12 ? 'PM' : 'AM';
  return `${String(hour12).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}:${String(p.second).padStart(2, '0')} ${period}`;
}

export function formatBstClockBn(utcMs: number): string {
  const p = getBstParts(utcMs);
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  const period = getBengaliPeriod(p.hour);
  return `${period} ${toBengaliDigits(String(hour12).padStart(2, '0'))}:${toBengaliDigits(
    String(p.minute).padStart(2, '0')
  )}:${toBengaliDigits(String(p.second).padStart(2, '0'))}`;
}

export function formatBstTimeShortEn(hour24: number, minute: number): string {
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function formatBstTimeShortBn(hour24: number, minute: number): string {
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = getBengaliPeriod(hour24);
  return `${period} ${toBengaliDigits(hour12)}:${toBengaliDigits(String(minute).padStart(2, '0'))}`;
}

/**
 * NOAA approximate solar sunrise/sunset/Fajr calculation for Bangladesh Standard Time
 * using fixed Dhaka reference coordinates (23.8103° N, 90.4125° E, UTC+6).
 * No GPS or user location selection is used.
 */
const DHAKA_LAT_DEG = 23.8103;
const DHAKA_LON_DEG = 90.4125;
const BST_TZ_HOURS = 6;

function dayOfYear(date: GregorianDate): number {
  const start = Date.UTC(date.year, 0, 1);
  const curr = Date.UTC(date.year, date.month - 1, date.day);
  return Math.floor((curr - start) / 86_400_000) + 1;
}

function solarEventMinutesBst(date: GregorianDate, zenithDeg: number, isSunrise: boolean): number {
  const n = dayOfYear(date);
  const lngHour = DHAKA_LON_DEG / 15;
  const t = n + ((isSunrise ? 6 : 18) - lngHour) / 24;
  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;

  const M = 0.9856 * t - 3.289;
  let L = M + 1.916 * Math.sin(M * deg2rad) + 0.02 * Math.sin(2 * M * deg2rad) + 282.634;
  L = ((L % 360) + 360) % 360;

  let RA = rad2deg * Math.atan(0.91764 * Math.tan(L * deg2rad));
  RA = ((RA % 360) + 360) % 360;
  const lQuad = Math.floor(L / 90) * 90;
  const raQuad = Math.floor(RA / 90) * 90;
  RA = (RA + (lQuad - raQuad)) / 15;

  const sinDec = 0.39782 * Math.sin(L * deg2rad);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH =
    (Math.cos(zenithDeg * deg2rad) - sinDec * Math.sin(DHAKA_LAT_DEG * deg2rad)) /
    (cosDec * Math.cos(DHAKA_LAT_DEG * deg2rad));

  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const H = isSunrise
    ? (360 - rad2deg * Math.acos(clampedCosH)) / 15
    : (rad2deg * Math.acos(clampedCosH)) / 15;

  const T = H + RA - 0.06571 * t - 6.622;
  let UT = ((T - lngHour) % 24 + 24) % 24;
  let localHours = ((UT + BST_TZ_HOURS) % 24 + 24) % 24;
  return Math.round(localHours * 60);
}

export interface DhakaSolarTimes {
  maghribHour: number;
  maghribMinute: number;
  maghribTotalMinutes: number;
  fajrHour: number;
  fajrMinute: number;
  sunriseHour: number;
  sunriseMinute: number;
}

export function getDhakaSolarTimes(date: GregorianDate): DhakaSolarTimes {
  // Standard sunset zenith 90.833°; Fajr uses 18° (Islamic Foundation Bangladesh standard)
  const maghribMins = solarEventMinutesBst(date, 90.833, false);
  const sunriseMins = solarEventMinutesBst(date, 90.833, true);
  const fajrMins = solarEventMinutesBst(date, 108, true);

  return {
    maghribHour: Math.floor(maghribMins / 60),
    maghribMinute: maghribMins % 60,
    maghribTotalMinutes: maghribMins,
    fajrHour: Math.floor(fajrMins / 60),
    fajrMinute: fajrMins % 60,
    sunriseHour: Math.floor(sunriseMins / 60),
    sunriseMinute: sunriseMins % 60,
  };
}

export function computeCountdown(
  targetUtcMs: number,
  endUtcMs: number,
  nowUtcMs: number
): CountdownParts {
  const diff = targetUtcMs - nowUtcMs;
  const isOngoing = nowUtcMs >= targetUtcMs && nowUtcMs < endUtcMs;
  const isPast = nowUtcMs >= endUtcMs;

  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast,
      isOngoing,
      isToday: isOngoing,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
    isOngoing: false,
    isToday: days === 0,
  };
}
