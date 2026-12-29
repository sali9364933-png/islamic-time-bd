import { LanguageMode } from '../types/islamic';

interface TraditionsViewProps {
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
}

const DIFFERENCE_TOPICS = [
  {
    titleEn: 'Bangladesh Moon Sighting vs. Global Astronomical Tables',
    titleBn: 'বাংলাদেশের চাঁদ দেখা ও আন্তর্জাতিক জ্যোতির্বিদ্যার হিসাব',
    bodyEn:
      'Bangladesh follows local crescent sighting (Ru’yat al-Hilal), officially announced by the National Moon Sighting Committee under the Islamic Foundation Bangladesh after sunset on the 29th of each lunar month. Consequently, Hijri dates in Bangladesh often begin one day after Saudi Arabia’s Umm al-Qura calendar. All upcoming lunar months here are therefore transparently marked Estimated until officially announced.',
    bodyBn:
      'বাংলাদেশে প্রতিটি চান্দ্র মাসের ২৯ তারিখ সন্ধ্যায় জাতীয় চাঁদ দেখা কমিটির (ইসলামিক ফাউন্ডেশন) ঘোষণার মাধ্যমে নতুন মাস নির্ধারিত হয়। ফলে সৌদি আরবের উম্মুল কুরা ক্যালেন্ডারের তুলনায় বাংলাদেশে প্রায়ই ১ দিন পরে মাস শুরু হয়। এজন্য ভবিষ্যৎ সকল চান্দ্র তারিখ “আনুমানিক” হিসেবে উল্লেখ করা হয়েছে।',
  },
  {
    titleEn: 'Day Boundary: Sunset (Maghrib) vs. Midnight',
    titleBn: 'দিন পরিবর্তনের সময়: সূর্যাস্ত (মাগরিব) বনাম মধ্যরাত',
    bodyEn:
      'In the Islamic calendar, each new day and its corresponding night begin at sunset (Maghrib), whereas the Gregorian civil date changes at 12:00 AM midnight. This means special nights such as Laylatul Qadr or Shab-e-Barat occur on the evening preceding the Gregorian date listed in calendar grids.',
    bodyBn:
      'ইসলামি বর্ষপঞ্জিতে নতুন দিন ও রাত সূর্যাস্তের (মাগরিব) পর থেকে শুরু হয়, অথচ গ্রেগোরিয়ান তারিখ মধ্যরাত ১২টায় পরিবর্তিত হয়। তাই শবে বরাত, শবে মেরাজ বা লাইলাতুল কদরের মতো বিশেষ রাতগুলো তালিকাভুক্ত গ্রেগোরিয়ান তারিখের আগের সন্ধ্যায় শুরু হয়।',
  },
  {
    titleEn: 'Laylatul Qadr (All Odd Nights vs. 27th Night)',
    titleBn: 'লাইলাতুল কদর (শেষ দশকের সকল বিজোড় রাত বনাম ২৭তম রাত)',
    bodyEn:
      'While the 27th night of Ramadan is widely emphasized in Bangladesh, authentic Hadith explicitly instructs believers to seek Laylatul Qadr across all odd nights of the final ten days (21st, 23rd, 25th, 27th, and 29th). Our calendar lists every odd night so users do not mistakenly treat the 27th as universally confirmed.',
    bodyBn:
      'বাংলাদেশে ২৭ রমজানের রাত সর্বাধিক গুরুত্ব পেলেও সহিহ হাদিসে শেষ দশকের সব বিজোড় রাতে (২১, ২৩, ২৫, ২৭ ও ২৯) লাইলাতুল কদর অনুসন্ধানের নির্দেশ দেওয়া হয়েছে। তাই আমাদের বর্ষপঞ্জিতে পাঁচটি বিজোড় রাতই অন্তর্ভুক্ত করা হয়েছে।',
  },
  {
    titleEn: 'Day of Arafah Fasting Alignment in Bangladesh',
    titleBn: 'বাংলাদেশে আরাফার দিনের রোজা নির্ধারণ',
    bodyEn:
      'Because Bangladesh and Saudi Arabia frequently differ by one day in starting Dhu al-Hijjah, scholars hold two respectful views for non-pilgrims in Bangladesh: (1) fasting on local 9 Dhu al-Hijjah (the standard local-sighting ruling followed by the majority Hanafi scholarship in Bangladesh), or (2) fasting on the day pilgrims stand at Arafah in Makkah.',
    bodyBn:
      'জিলহজ মাস শুরুতে বাংলাদেশ ও সৌদি আরবের মধ্যে সাধারণত ১ দিনের পার্থক্য থাকে। তাই বাংলাদেশে আরাফার রোজা পালনের ক্ষেত্রে স্থানীয় ৯ জিলহজে রাখা (বাংলাদেশে প্রচলিত প্রধান মত) এবং সৌদি আরবে হজের দিনের সাথে মিলিয়ে রাখা—উভয় মতই আলেমদের আলোচনায় রয়েছে।',
  },
  {
    titleEn: 'Day of Ashura (10 Muharram)',
    titleBn: 'পবিত্র আশুরা (১০ মুহাররম)',
    bodyEn:
      'All Muslims revere Ashura as the day of Prophet Musa’s (AS) deliverance and mourn the tragic martyrdom of Imam al-Husayn (RA) at Karbala. Sunni practice centers on voluntary fasting (pairing 9th & 10th or 10th & 11th Muharram) and quiet reflection, whereas Shia communities observe formal mourning gatherings.',
    bodyBn:
      'আশুরার দিনে হযরত মুসা (আ.)-এর মুক্তি ও কারবালায় হযরত হুসাইন (রা.)-এর শাহাদাতের স্মৃতি জড়িত। আহলে সুন্নাত ওয়াল জামাতে ৯ ও ১০ অথবা ১০ ও ১১ মুহাররম নফল রোজা ও সংযত স্মরণের ওপর গুরুত্ব দেওয়া হয়।',
  },
  {
    titleEn: 'Shab-e-Barat (15 Sha’ban) & Shab-e-Meraj (27 Rajab)',
    titleBn: 'শবে বরাত (১৫ শাবান) ও শবে মেরাজ (২৭ রজব)',
    bodyEn:
      'Both nights are widely cherished across Bangladesh for prayer and repentance. Scholarly transparency requires noting that: (a) classical historians differ on the exact calendar date of Isra’ wal-Mi’raj, as authentic primary narrations do not specify 27 Rajab; and (b) scholars differ regarding the strength of narrations prescribing special fixed prayers or a stand-alone fast on 15 Sha’ban (though 13–15 Sha’ban are established Ayyam al-Beed fasts).',
    bodyBn:
      'এ দুটি রজনী বাংলাদেশে ব্যাপকভাবে পালিত হলেও আলেমগণ স্পষ্ট করেন যে, (ক) ইসরা ও মেরাজের ঘটনা সত্য হলেও এর নির্দিষ্ট তারিখ হিসেবে ২৭ রজব নিয়ে ঐতিহাসিক মতভেদ রয়েছে; (খ) ১৫ শাবানের রাতে বিশেষ নির্ধারিত নামাজ ও একক রোজা নিয়ে মুহাদ্দিস ও ফকিহদের মাঝে ভিন্নমত আছে (তবে ১৩–১৫ শাবান আইয়্যামে বীযের রোজা সহিহ হাদিসে প্রমাণিত)।',
  },
  {
    titleEn: 'Eid-e-Milad-un-Nabi & Regional Cultural Occasions',
    titleBn: 'ঈদে মিলাদুন্নবী ও আঞ্চলিক সাংস্কৃতিক স্মরণ',
    bodyEn:
      'Twelve Rabi’ al-Awwal is widely commemorated in Bangladesh for the Prophet’s ﷺ birth (historians also note 9 Rabi’ al-Awwal and record 12 Rabi’ al-Awwal as his passing). Muslim scholars hold differing views on holding formal annual Mawlid celebrations versus weekly Monday fasting and continuous Sirah study. Similarly, Fateha-e-Yazdaham (11 Rabi’ al-Thani) and Akhir-i-Chahar Shamba are categorized strictly as regional South Asian cultural remembrances, not universally mandated Eids.',
    bodyBn:
      '১২ রবিউল আউয়াল নবী করিম ﷺ-এর জন্ম ও ইন্তিকালের তারিখ হিসেবে স্মরণীয় (জন্ম তারিখ নিয়ে ৯ ও ১২ রবিউল আউয়ালের মতভেদ রয়েছে)। বার্ষিক আনুষ্ঠানিক উদযাপন বনাম প্রতি সোমবার রোজা ও সীরাত চর্চার ব্যাপারে আলেমদের ভিন্নমত রয়েছে। একইভাবে ফাতেহা-ই-ইয়াজদাহম ও আখেরি চাহার শোম্বাকে কেবল আঞ্চলিক সাংস্কৃতিক স্মরণ হিসেবে শ্রেণিবদ্ধ করা হয়েছে।',
  },
];

export function TraditionsView({ lang, onChangeLang }: TraditionsViewProps) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#E0DDD3]">
        <div>
          <div className="text-xs text-[#565B57]">
            Methodology · Scholarly Transparency · Bangladesh Context
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1A1D1B] balance">
            {lang === 'bn'
              ? 'চাঁদ দেখা ও মতামতের ভিন্নতা'
              : 'Moon Sighting & Tradition Differences'}
          </h1>
          <p className="mt-2 text-sm text-[#565B57] max-w-2xl leading-relaxed">
            {lang === 'bn'
              ? 'কোনো বিতর্কিত তারিখকে সর্বজনীন হিসেবে উপস্থাপন না করে, ইসলামের প্রামাণ্য ঐতিহ্য ও বাংলাদেশের চাঁদ দেখার নীতিমালা স্পষ্টভাবে তুলে ধরা হয়েছে।'
              : 'Islamic Time BD distinguishes confirmed rules from estimated lunar dates and respectfully explains where classical scholarship or regional traditions differ.'}
          </p>
        </div>

        <div className="inline-flex items-center self-start sm:self-auto gap-1 p-1 bg-[#F0EFE9] rounded-md">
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
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap ${
                lang === opt.id ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status Definitions */}
      <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 pb-10 border-b border-[#E0DDD3]">
        <div className="p-6 bg-[#EBF2EE] border border-[#CFE0D6] rounded-md">
          <div className="text-xs font-semibold text-[#0F4C3A] tracking-wide">
            Confirmed / Observed Dates
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D1B]">
            Fixed Cycles &amp; Entered Months
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#2C3A34]">
            Used solely for (1) weekly solar-day Sunnah observances like Mondays, Thursdays, and
            Jumu’ah Fridays, and (2) lunar months that have already entered or passed in Bangladesh.
          </p>
        </div>

        <div className="p-6 bg-[#F6F0E4] border border-[#E0D5C1] rounded-md">
          <div className="text-xs font-semibold text-[#7A5C2E] tracking-wide">
            Estimated Dates
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D1B]">
            Pending Moon Sighting
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#453A26]">
            Used for all upcoming Hijri lunar months whose crescent has not yet been sighted in
            Bangladesh. Actual Gregorian dates may shift by ±1 day upon official announcement.
          </p>
        </div>
      </section>

      {/* Reading Articles */}
      <div className="divide-y divide-[#E0DDD3]">
        {DIFFERENCE_TOPICS.map((topic, idx) => (
          <article key={topic.titleEn} className="py-8">
            <div className="text-xs font-mono text-[#565B57] tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </div>
            {lang !== 'bn' && (
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B] balance">
                {topic.titleEn}
              </h2>
            )}
            {lang !== 'en' && (
              <h3
                className={`bn-display text-[#0F4C3A] ${
                  lang === 'bn' ? 'mt-1.5 text-2xl sm:text-3xl font-semibold' : 'mt-1 text-lg font-medium'
                }`}
              >
                {topic.titleBn}
              </h3>
            )}
            {lang !== 'bn' && (
              <p className="mt-3 text-[15px] leading-relaxed text-[#1A1D1B] max-w-prose">
                {topic.bodyEn}
              </p>
            )}
            {lang !== 'en' && (
              <p className="mt-3 text-[15px] leading-relaxed bn-text text-[#3E4340] max-w-prose">
                {topic.bodyBn}
              </p>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
