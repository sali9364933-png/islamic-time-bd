import { ActiveTab } from './Header';

interface FooterProps {
  onNavigate: (tab: ActiveTab) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#E0DDD3] bg-[#F0EFE9]/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E0DDD3]">
          <div className="md:col-span-5">
            <div className="font-display text-2xl font-semibold text-[#1A1D1B]">
              Islamic Time BD
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#565B57] max-w-md">
              A dedicated Hijri year calendar and Islamic events almanac calculated strictly
              in Bangladesh Standard Time (UTC+6). Contains Islamic religious, historical,
              Sunnah, and cultural occasions only—no national or secular public holidays.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#565B57] bn-text max-w-md">
              বাংলাদেশ স্ট্যান্ডার্ড টাইম (BST) অনুযায়ী পরিচালিত পূর্ণাঙ্গ ইসলামি বর্ষপঞ্জি ও হিজরি ঘটনাবলি।
              ভবিষ্যৎ চান্দ্র মাসের তারিখসমূহ জাতীয় চাঁদ দেখা কমিটির ঘোষণার সাপেক্ষে আনুমানিক হিসেবে প্রদর্শিত।
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <div className="text-xs font-semibold text-[#1A1D1B] tracking-wide mb-3">
              Calendar Sections
            </div>
            <ul className="space-y-2 text-sm text-[#565B57]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#0F4C3A] transition-colors cursor-pointer"
                >
                  Upcoming Occasion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('calendar')}
                  className="hover:text-[#0F4C3A] transition-colors cursor-pointer"
                >
                  12-Month Hijri Year
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="hover:text-[#0F4C3A] transition-colors cursor-pointer"
                >
                  All Event Categories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('recurring')}
                  className="hover:text-[#0F4C3A] transition-colors cursor-pointer"
                >
                  Recurring Sunnah Days
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quran')}
                  className="hover:text-[#0F4C3A] transition-colors cursor-pointer"
                >
                  30-Para Quran Sharif
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-semibold text-[#1A1D1B] tracking-wide mb-3">
              Calendar Basis
            </div>
            <ul className="space-y-2 text-sm text-[#565B57]">
              <li>Time zone: Bangladesh Standard Time (UTC+6)</li>
              <li>Islamic day boundary: Maghrib (sunset)</li>
              <li>Future lunar dates: Pending local crescent sighting</li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('traditions')}
                  className="text-[#0F4C3A] underline underline-offset-4 hover:text-[#0B3B2D] cursor-pointer"
                >
                  Read sighting &amp; tradition notes
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#565B57]">
          <span>Islamic Time BD · Hijri Almanac for Bangladesh</span>
          <span>No GPS or location tracking · Calculated in BST (UTC+6)</span>
        </div>
      </div>
    </footer>
  );
}
