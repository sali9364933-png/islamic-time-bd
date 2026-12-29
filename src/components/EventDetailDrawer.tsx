import { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { LanguageMode, ResolvedEvent } from '../types/islamic';
import { CATEGORY_MAP } from '../data/islamicEvents';
import {
  computeCountdown,
  formatGregorianBn,
  formatGregorianEn,
  formatGregorianRangeBn,
  formatGregorianRangeEn,
  WEEKDAYS_BN,
  WEEKDAYS_EN,
  getGregorianWeekday,
} from '../lib/bstTime';
import { formatHijriRangeBn, formatHijriRangeEn } from '../lib/hijriCalendar';
import { CountdownClock } from './CountdownClock';

interface EventDetailDrawerProps {
  event: ResolvedEvent | null;
  nowUtcMs: number;
  lang: LanguageMode;
  onClose: () => void;
  onOpenMonth: (hijriYear: number, hijriMonth: number) => void;
}

const CONSENSUS_LABELS = {
  universal: { en: 'Universally Agreed', bn: 'সর্বজনীনভাবে স্বীকৃত' },
  widely_observed: { en: 'Widely Observed', bn: 'ব্যাপকভাবে পালিত' },
  varied_traditions: { en: 'Scholarly Differences Noted', bn: 'আলেমদের মতভিন্নতা রয়েছে' },
  regional_cultural: { en: 'Regional Cultural Remembrance', bn: 'আঞ্চলিক সাংস্কৃতিক স্মরণ' },
};

const FASTING_LABELS = {
  recommended: { en: 'Voluntary Fast Recommended (Sunnah)', bn: 'সুন্নাহ নফল রোজা উত্তম' },
  obligatory: { en: 'Obligatory Fast (Fard)', bn: 'ফরজ রোজা' },
  prohibited: { en: 'Fasting Prohibited', bn: 'রোজা রাখা নিষিদ্ধ' },
  optional: { en: 'Optional Voluntary Fast', bn: 'ঐচ্ছিক নফল রোজা' },
};

export function EventDetailDrawer({
  event,
  nowUtcMs,
  lang,
  onClose,
  onOpenMonth,
}: EventDetailDrawerProps) {
  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [event, onClose]);

  if (!event) return null;

  const category = CATEGORY_MAP[event.category];
  const countdown = computeCountdown(event.targetUtcMs, event.endUtcMs, nowUtcMs);
  const weekdayIdx = getGregorianWeekday(event.gregorian);
  const consensus = CONSENSUS_LABELS[event.consensus];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-[#1A1D1B]/35 backdrop-blur-[1px] cursor-pointer"
        aria-label="Close event details"
      />

      {/* Archival sheet drawer */}
      <div className="relative z-10 w-full max-w-xl bg-[#F8F8F5] h-full overflow-y-auto border-l border-[#E0DDD3] p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E0DDD3]">
            <div className="text-xs text-[#565B57] leading-relaxed">
              <span>{lang === 'bn' ? category.nameBn : category.nameEn}</span>
              <span className="mx-2" aria-hidden="true">·</span>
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
            <button
              type="button"
              onClick={onClose}
              className="p-2 -mr-2 -mt-1 text-[#565B57] hover:text-[#1A1D1B] hover:bg-[#F0EFE9] rounded-md transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Bilingual Title */}
          <div className="pt-6">
            {lang !== 'bn' && (
              <h2
                id="event-drawer-title"
                className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B] leading-tight balance"
              >
                {event.titleEn}
              </h2>
            )}
            {lang !== 'en' && (
              <p
                id={lang === 'bn' ? 'event-drawer-title' : undefined}
                className={`bn-display text-[#0F4C3A] leading-snug ${
                  lang === 'bn' ? 'text-3xl font-semibold' : 'text-xl mt-2 font-medium'
                }`}
              >
                {event.titleBn}
              </p>
            )}
          </div>

          {/* Countdown */}
          <div className="mt-6">
            <div className="text-xs text-[#565B57] mb-2">
              {countdown.isPast
                ? lang === 'bn'
                  ? 'এই তারিখটি অতিবাহিত হয়েছে'
                  : 'This date has passed in Bangladesh Standard Time'
                : countdown.isOngoing
                ? lang === 'bn'
                  ? 'বাংলাদেশ সময় (BST) অনুযায়ী আজ চলমান'
                  : 'Currently active in Bangladesh Standard Time'
                : lang === 'bn'
                ? 'শুরু হতে বাকি সময় (বাংলাদেশ সময়)'
                : 'Live countdown (Bangladesh Standard Time · UTC+6)'}
            </div>
            <CountdownClock
              parts={countdown}
              variant="drawer"
              lang={lang}
              startsAtMaghrib={event.startsAtMaghrib}
            />
          </div>

          {/* Accession Metadata Definition List */}
          <dl className="mt-6 divide-y divide-[#E0DDD3] border-b border-[#E0DDD3] text-sm">
            <div className="py-3 grid grid-cols-3 gap-4">
              <dt className="text-[#565B57]">{lang === 'bn' ? 'হিজরি তারিখ' : 'Hijri Date'}</dt>
              <dd className="col-span-2 text-[#1A1D1B] font-medium">
                {lang !== 'bn' && <div>{formatHijriRangeEn(event.hijri, event.hijriEnd)}</div>}
                {lang !== 'en' && (
                  <div className="bn-text text-[#565B57] font-normal">
                    {formatHijriRangeBn(event.hijri, event.hijriEnd)}
                  </div>
                )}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-3 gap-4">
              <dt className="text-[#565B57]">{lang === 'bn' ? 'গ্রেগোরিয়ান' : 'Gregorian (BST)'}</dt>
              <dd className="col-span-2 text-[#1A1D1B]">
                {lang !== 'bn' && (
                  <div className="font-medium">
                    {WEEKDAYS_EN[weekdayIdx]}, {formatGregorianRangeEn(event.gregorian, event.gregorianEnd)}
                  </div>
                )}
                {lang !== 'en' && (
                  <div className="bn-text text-[#565B57]">
                    {WEEKDAYS_BN[weekdayIdx]}, {formatGregorianRangeBn(event.gregorian, event.gregorianEnd)}
                  </div>
                )}
                {event.startsAtMaghrib && event.eveningStartGregorian && (
                  <div className="mt-1.5 text-xs text-[#7A5C2E] leading-relaxed">
                    {lang === 'bn'
                      ? `দিবাগত রাত শুরু: ${WEEKDAYS_BN[getGregorianWeekday(event.eveningStartGregorian)]}, ${formatGregorianBn(event.eveningStartGregorian)} — মাগরিব আনুমানিক ${event.maghribTimeBn} BST।`
                      : `Begins evening of ${WEEKDAYS_EN[getGregorianWeekday(event.eveningStartGregorian)]}, ${formatGregorianEn(event.eveningStartGregorian, true)} at Maghrib (${event.maghribTimeEn} BST in Dhaka).`}
                  </div>
                )}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-3 gap-4">
              <dt className="text-[#565B57]">{lang === 'bn' ? 'তারিখের অবস্থান' : 'Date Status'}</dt>
              <dd className="col-span-2">
                <div
                  className={`font-medium ${
                    event.dateStatus === 'confirmed' ? 'text-[#0F4C3A]' : 'text-[#7A5C2E]'
                  }`}
                >
                  {lang === 'bn' ? event.statusLabelBn : event.statusLabelEn}
                </div>
                <div className="mt-0.5 text-xs text-[#565B57]">
                  {event.dateStatus === 'estimated'
                    ? 'Subject to Bangladesh National Moon Sighting Committee announcement (±1 day).'
                    : event.isRecurring
                    ? 'Fixed by the weekly solar day cycle or already-entered lunar month.'
                    : 'This lunar month has already commenced in Bangladesh.'}
                </div>
              </dd>
            </div>
            <div className="py-3 grid grid-cols-3 gap-4">
              <dt className="text-[#565B57]">{lang === 'bn' ? 'ঐকমত্যের মাত্রা' : 'Consensus'}</dt>
              <dd className="col-span-2 text-[#1A1D1B]">
                {lang === 'bn' ? consensus.bn : consensus.en}
              </dd>
            </div>
            {event.fastingNote && (
              <div className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-[#565B57]">{lang === 'bn' ? 'রোজার বিধান' : 'Fasting Status'}</dt>
                <dd
                  className={`col-span-2 font-medium ${
                    event.fastingNote === 'prohibited' ? 'text-[#8B2E24]' : 'text-[#0F4C3A]'
                  }`}
                >
                  {lang === 'bn'
                    ? FASTING_LABELS[event.fastingNote].bn
                    : FASTING_LABELS[event.fastingNote].en}
                </dd>
              </div>
            )}
          </dl>

          {/* Editorial Description */}
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#1A1D1B]">
            <section>
              <h3 className="font-display text-xl font-semibold text-[#1A1D1B] mb-1.5">
                {lang === 'bn' ? 'তাৎপর্য ও পটভূমি' : 'Significance & Context'}
              </h3>
              {lang !== 'bn' && <p>{event.summaryEn}</p>}
              {lang !== 'en' && <p className="bn-text text-[#3E4340] mt-2">{event.summaryBn}</p>}
            </section>

            <section className="pt-4 border-t border-[#E0DDD3]">
              <h3 className="font-display text-xl font-semibold text-[#1A1D1B] mb-1.5">
                {lang === 'bn' ? 'সুন্নাহ ও করণীয় আমল' : 'Recommended Practices'}
              </h3>
              {lang !== 'bn' && <p>{event.practicesEn}</p>}
              {lang !== 'en' && <p className="bn-text text-[#3E4340] mt-2">{event.practicesBn}</p>}
            </section>

            {(event.differencesNoteEn || event.differencesNoteBn) && (
              <section className="p-4 bg-[#F6F0E4] border border-[#E0D5C1] rounded-md">
                <h3 className="text-xs font-semibold text-[#7A5C2E] tracking-wide mb-1.5">
                  {lang === 'bn'
                    ? 'মতামতের ভিন্নতা ও চাঁদ দেখা সংক্রান্ত নোট'
                    : 'Tradition & Moon-Sighting Note'}
                </h3>
                {lang !== 'bn' && event.differencesNoteEn && (
                  <p className="text-sm leading-relaxed text-[#3E3524]">{event.differencesNoteEn}</p>
                )}
                {lang !== 'en' && event.differencesNoteBn && (
                  <p className="text-sm leading-relaxed bn-text text-[#3E3524] mt-2">
                    {event.differencesNoteBn}
                  </p>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Footer Action */}
        <div className="pt-8 mt-8 border-t border-[#E0DDD3] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              onOpenMonth(event.hijri.year, event.hijri.month);
              onClose();
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] cursor-pointer"
          >
            <span>Open full Hijri month</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#1A1D1B] border border-[#D4D0C5] hover:bg-[#F0EFE9] rounded-md transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
