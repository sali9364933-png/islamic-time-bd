import { useMemo } from 'react';
import { LanguageMode, ResolvedEvent } from '../types/islamic';
import { getUpcomingRecurringEvents } from '../lib/eventResolver';
import {
  computeCountdown,
  formatGregorianBn,
  formatGregorianEn,
  WEEKDAYS_BN,
  WEEKDAYS_EN,
  getGregorianWeekday,
} from '../lib/bstTime';
import { formatHijriBn, formatHijriEn } from '../lib/hijriCalendar';
import { CountdownClock } from './CountdownClock';

interface RecurringViewProps {
  nowUtcMs: number;
  dayBucket: number;
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
  onSelectEvent: (event: ResolvedEvent) => void;
}

export function RecurringView({
  nowUtcMs,
  dayBucket,
  lang,
  onChangeLang,
  onSelectEvent,
}: RecurringViewProps) {
  const schedule = useMemo(
    () =>
      getUpcomingRecurringEvents(140, {
        mondayThursday: 10,
        ayyamAlBeed: 9,
        jumuah: 6,
        firstOfMonth: 4,
      }),
    [dayBucket]
  );

  const groups = [
    {
      key: 'monday_thursday' as const,
      titleEn: 'Mondays & Thursdays (Sunnah Fasting)',
      titleBn: 'সোমবার ও বৃহস্পতিবার (সুন্নাহ রোজা)',
      descEn:
        'Fixed weekly solar-day cycle — confirmed automatically. Automatically warns when a Monday or Thursday coincides with Eid or Days of Tashriq (fasting prohibited) or Ramadan.',
      descBn:
        'সপ্তাহের নির্দিষ্ট দিন হওয়ায় এগুলো স্বয়ংক্রিয়ভাবে নিশ্চিত। ঈদ বা আইয়্যামে তাশরিকের সাথে মিলে গেলে রোজা নিষিদ্ধের সতর্কতা প্রদর্শিত হয়।',
    },
    {
      key: 'ayyam_al_beed' as const,
      titleEn: 'Ayyam al-Beed (13th, 14th & 15th of Each Hijri Month)',
      titleBn: 'আইয়্যামে বীয (প্রতি হিজরি মাসের ১৩, ১৪ ও ১৫ তারিখ)',
      descEn:
        'The three “White Days” surrounding the full moon each lunar month. Future months remain marked Estimated pending crescent sighting. Note: fasting is prohibited on 13 Dhu al-Hijjah (Day of Tashriq).',
      descBn:
        'প্রতিটি চান্দ্র মাসের পূর্ণিমার তিনটি দিন। ভবিষ্যৎ মাসের তারিখ চাঁদ দেখার ওপর নির্ভরশীল। দ্রষ্টব্য: ১৩ জিলহজ আইয়্যামে তাশরিক হওয়ায় রোজা রাখা নিষিদ্ধ।',
    },
    {
      key: 'jumuah' as const,
      titleEn: 'Jumu’ah (Weekly Friday Gathering)',
      titleBn: 'পবিত্র জুমুআহ (সাপ্তাহিক শুক্রবার)',
      descEn:
        'Every Friday brings congregational Jumu’ah prayer, khutbah, Surah al-Kahf, salawat, and the blessed final hour of du’a before Maghrib.',
      descBn:
        'প্রতি শুক্রবার জুমুআর জামাত, খুতবা, সুরা কাহফ পাঠ, দরুদ ও মাগরিবের পূর্বে দোয়া কবুলের সময় অনুসন্ধান।',
    },
    {
      key: 'first_of_month' as const,
      titleEn: 'First Day of Each Upcoming Hijri Month',
      titleBn: 'প্রতিটি নতুন হিজরি মাসের ১ম দিন',
      descEn:
        'Monthly lunar transitions in Bangladesh. Official confirmation occurs only after sunset sighting of the crescent by the National Moon Sighting Committee.',
      descBn:
        'প্রতিটি নতুন চান্দ্র মাসের সূচনা। জাতীয় চাঁদ দেখা কমিটির ঘোষণার পরই চূড়ান্ত তারিখ নিশ্চিত হয়।',
    },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E0DDD3]">
        <div>
          <div className="text-xs text-[#565B57]">
            Automatically calculated in Bangladesh Standard Time (UTC+6)
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1A1D1B] balance">
            {lang === 'bn' ? 'নিয়মিত সাপ্তাহিক ও মাসিক আমল' : 'Recurring Islamic Observances'}
          </h1>
          <p className="mt-2 text-sm text-[#565B57] max-w-2xl">
            {lang === 'bn'
              ? 'সোমবার ও বৃহস্পতিবার, আইয়্যামে বীয (১৩–১৫ তারিখ), জুমুআহ এবং নতুন হিজরি মাসের সূচনা—প্রতিটির জন্য আলাদা লাইভ কাউন্টডাউন।'
              : 'Live upcoming schedules for weekly Sunnah fasting days, monthly Ayyam al-Beed, Jumu’ah Fridays, and upcoming lunar month starts.'}
          </p>
        </div>

        <div className="inline-flex items-center self-start lg:self-auto gap-1 p-1 bg-[#F0EFE9] rounded-md">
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
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap ${
                lang === opt.id ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 space-y-16">
        {groups.map((grp) => {
          const items = schedule.filter((ev) => ev.recurrenceKind === grp.key);
          return (
            <section key={grp.key}>
              <div className="pb-5 border-b border-[#1A1D1B]/15">
                <h2 className="font-display text-3xl font-semibold text-[#1A1D1B]">
                  {lang === 'bn' ? grp.titleBn : grp.titleEn}
                </h2>
                {lang === 'both' && (
                  <p className="bn-text text-sm text-[#0F4C3A] mt-0.5">{grp.titleBn}</p>
                )}
                <p className="mt-2 text-sm text-[#565B57] max-w-3xl">
                  {lang === 'bn' ? grp.descBn : grp.descEn}
                </p>
              </div>

              <div className="divide-y divide-[#E0DDD3]">
                {items.map((ev) => {
                  const cd = computeCountdown(ev.targetUtcMs, ev.endUtcMs, nowUtcMs);
                  const wd = getGregorianWeekday(ev.gregorian);
                  return (
                    <button
                      key={ev.uid}
                      type="button"
                      onClick={() => onSelectEvent(ev)}
                      className="w-full text-left py-4 px-2 -mx-2 hover:bg-[#F0EFE9]/70 transition-colors rounded-md grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-center cursor-pointer group"
                    >
                      <div className="md:col-span-5">
                        <div className="font-medium text-[#1A1D1B] group-hover:text-[#0F4C3A] transition-colors">
                          {lang === 'bn' ? ev.titleBn : ev.titleEn}
                        </div>
                        {lang === 'both' && (
                          <div className="bn-text text-xs text-[#565B57]">{ev.titleBn}</div>
                        )}
                        <div className="mt-1 text-xs text-[#565B57]">
                          <span
                            className={
                              ev.dateStatus === 'confirmed'
                                ? 'text-[#0F4C3A] font-medium'
                                : 'text-[#7A5C2E] font-medium'
                            }
                          >
                            {lang === 'bn' ? ev.statusLabelBn : ev.statusLabelEn}
                          </span>
                          {ev.subtitleEn && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span
                                className={
                                  ev.fastingNote === 'prohibited'
                                    ? 'text-[#8B2E24] font-medium'
                                    : ''
                                }
                              >
                                {lang === 'bn' ? ev.subtitleBn : ev.subtitleEn}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="md:col-span-4 text-sm">
                        <div className="text-[#1A1D1B]">
                          {lang === 'bn'
                            ? `${WEEKDAYS_BN[wd]}, ${formatGregorianBn(ev.gregorian)}`
                            : `${WEEKDAYS_EN[wd]}, ${formatGregorianEn(ev.gregorian, true)}`}
                        </div>
                        <div className="text-xs text-[#565B57]">
                          {lang === 'bn' ? formatHijriBn(ev.hijri) : formatHijriEn(ev.hijri)}
                        </div>
                      </div>

                      <div className="md:col-span-3 md:text-right">
                        <CountdownClock parts={cd} variant="compact" lang={lang} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
