export type LanguageMode = 'both' | 'en' | 'bn';

export type EventCategoryId =
  | 'ramadan_fasting'
  | 'eid_celebrations'
  | 'hajj_qurbani'
  | 'months_new_year'
  | 'special_nights'
  | 'historical'
  | 'cultural'
  | 'sunnah_fasting';

export type DateStatus = 'confirmed' | 'estimated';

export type EventSignificance = 'major' | 'minor' | 'recurring';

export type ConsensusLevel = 'universal' | 'widely_observed' | 'varied_traditions' | 'regional_cultural';

export interface EventCategory {
  id: EventCategoryId;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
}

export interface HijriDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–30
}

export interface GregorianDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

export interface HijriMonthInfo {
  number: number; // 1–12
  nameEn: string;
  nameBn: string;
  nameAr: string;
  isSacred: boolean; // Ashhur al-Hurum (1, 7, 11, 12)
  typicalDays: '29–30' | '30' | '29';
  summaryEn: string;
  summaryBn: string;
  highlightEn: string;
  highlightBn: string;
}

export interface IslamicEventTemplate {
  id: string;
  titleEn: string;
  titleBn: string;
  hijriMonth: number;
  hijriDay: number;
  endHijriDay?: number;
  category: EventCategoryId;
  significance: EventSignificance;
  consensus: ConsensusLevel;
  startsAtMaghrib?: boolean; // Special nights begin the previous evening at Maghrib
  summaryEn: string;
  summaryBn: string;
  practicesEn: string;
  practicesBn: string;
  differencesNoteEn?: string;
  differencesNoteBn?: string;
  fastingNote?: 'recommended' | 'obligatory' | 'prohibited' | 'optional';
}

export interface ResolvedEvent {
  uid: string;
  templateId: string;
  titleEn: string;
  titleBn: string;
  subtitleEn?: string;
  subtitleBn?: string;
  category: EventCategoryId;
  significance: EventSignificance;
  consensus: ConsensusLevel;
  startsAtMaghrib?: boolean;
  hijri: HijriDate;
  hijriEnd?: HijriDate;
  gregorian: GregorianDate;
  gregorianEnd?: GregorianDate;
  eveningStartGregorian?: GregorianDate;
  maghribTimeEn?: string;
  maghribTimeBn?: string;
  targetUtcMs: number; // Exact UTC timestamp corresponding to BST event start
  endUtcMs: number; // Exact UTC timestamp corresponding to BST event end
  dateStatus: DateStatus;
  statusLabelEn: string;
  statusLabelBn: string;
  isRecurring: boolean;
  recurrenceKind?: 'monday_thursday' | 'ayyam_al_beed' | 'jumuah' | 'first_of_month';
  summaryEn: string;
  summaryBn: string;
  practicesEn: string;
  practicesBn: string;
  differencesNoteEn?: string;
  differencesNoteBn?: string;
  fastingNote?: 'recommended' | 'obligatory' | 'prohibited' | 'optional';
}

export interface CalendarDayCell {
  hijri: HijriDate;
  gregorian: GregorianDate;
  weekday: number; // 0 = Sunday, 6 = Saturday
  isTodayBst: boolean;
  isPastBst: boolean;
  isMonday: boolean;
  isThursday: boolean;
  isFriday: boolean;
  isAyyamAlBeed: boolean;
  isAyyamAlBeedFastingAllowed: boolean; // False on 13 Dhu al-Hijjah (Tashriq)
  isFirstOfMonth: boolean;
  events: ResolvedEvent[];
  dateStatus: DateStatus;
}

export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  isOngoing: boolean;
  isToday: boolean;
}
