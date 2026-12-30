import { CountdownParts, LanguageMode } from '../types/islamic';
import { toBengaliDigits } from '../lib/bstTime';

interface CountdownClockProps {
  parts: CountdownParts;
  variant?: 'hero' | 'minorHero' | 'compact' | 'drawer';
  lang: LanguageMode;
  startsAtMaghrib?: boolean;
  maghribTimeEn?: string;
  maghribTimeBn?: string;
  accentColor?: string;
}

export function CountdownClock({
  parts,
  variant = 'compact',
  lang,
  startsAtMaghrib,
  maghribTimeEn,
  maghribTimeBn,
  accentColor = '#E8C982',
}: CountdownClockProps) {
  const isBnOnly = lang === 'bn';
  const fmt = (n: number, pad = 2) => {
    const s = String(n).padStart(pad, '0');
    return isBnOnly ? toBengaliDigits(s) : s;
  };

  if (parts.isPast) {
    return (
      <span className="font-mono text-xs text-[#565B57] tabular-nums">
        {isBnOnly ? 'সম্পন্ন' : 'Observed'}
      </span>
    );
  }

  if (parts.isOngoing) {
    return (
      <div className="inline-flex items-center gap-2">
        <span
          className={`text-xs sm:text-sm font-semibold tracking-wide ${
            variant === 'hero' || variant === 'minorHero' ? 'text-white' : 'text-[#0F4C3A]'
          }`}
        >
          {isBnOnly ? 'আজ চলমান (BST)' : 'Ongoing Today (BST)'}
        </span>
      </div>
    );
  }

  if (variant === 'hero' || variant === 'minorHero') {
    const isMinor = variant === 'minorHero';
    const units = [
      { value: fmt(parts.days, parts.days >= 100 ? 3 : 2), labelEn: 'Days', labelBn: 'দিন' },
      { value: fmt(parts.hours), labelEn: 'Hours', labelBn: 'ঘণ্টা' },
      { value: fmt(parts.minutes), labelEn: 'Minutes', labelBn: 'মিনিট' },
      { value: fmt(parts.seconds), labelEn: 'Seconds', labelBn: 'সেকেন্ড' },
    ];
    return (
      <div>
        <div className={`grid grid-cols-4 ${isMinor ? 'gap-2.5 sm:gap-5' : 'gap-3 sm:gap-6'}`}>
          {units.map((u) => (
            <div
              key={u.labelEn}
              className="border-t pt-3 text-left"
              style={{ borderColor: `${accentColor}66` }}
            >
              <div
                className={`font-mono font-medium tracking-tight text-white tabular-nums leading-none ${
                  isMinor ? 'text-xl sm:text-3xl lg:text-4xl' : 'text-2xl sm:text-4xl lg:text-5xl'
                }`}
              >
                {u.value}
              </div>
              <div className="mt-1.5 text-[11px] sm:text-xs text-white/80 tracking-wide">
                {lang === 'bn' ? u.labelBn : lang === 'en' ? u.labelEn : `${u.labelEn} · ${u.labelBn}`}
              </div>
            </div>
          ))}
        </div>
        {startsAtMaghrib && (
          <p className="mt-3 text-xs text-white/80">
            {isBnOnly
              ? `ইসলামি রজনী মাগরিবের পর (ঢাকায় আনুমানিক ${maghribTimeBn ?? 'সূর্যাস্ত'} BST) থেকে শুরু হয়।`
              : `Countdown targets Maghrib onset (${maghribTimeEn ?? 'sunset'} BST in Dhaka), when Islamic nights begin.`}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'drawer') {
    const units = [
      { value: fmt(parts.days, 1), labelEn: 'Days', labelBn: 'দিন' },
      { value: fmt(parts.hours), labelEn: 'Hrs', labelBn: 'ঘণ্টা' },
      { value: fmt(parts.minutes), labelEn: 'Min', labelBn: 'মিনিট' },
      { value: fmt(parts.seconds), labelEn: 'Sec', labelBn: 'সেকেন্ড' },
    ];
    return (
      <div className="grid grid-cols-4 gap-3 py-4 border-y border-[#E0DDD3]">
        {units.map((u) => (
          <div key={u.labelEn} className="text-center">
            <div className="font-mono text-2xl font-medium text-[#0F4C3A] tabular-nums">
              {u.value}
            </div>
            <div className="mt-1 text-xs text-[#565B57]">
              {lang === 'bn' ? u.labelBn : u.labelEn}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Compact list row countdown
  if (parts.days > 0) {
    return (
      <div className="font-mono text-xs sm:text-sm text-[#1A1D1B] tabular-nums whitespace-nowrap">
        <span className="font-medium text-[#0F4C3A]">{fmt(parts.days, 1)}</span>
        <span className="text-[#565B57]">{isBnOnly ? 'দি ' : 'd '}</span>
        <span>{fmt(parts.hours)}</span>
        <span className="text-[#565B57]">{isBnOnly ? 'ঘ ' : 'h '}</span>
        <span>{fmt(parts.minutes)}</span>
        <span className="text-[#565B57]">{isBnOnly ? 'মি ' : 'm '}</span>
        <span>{fmt(parts.seconds)}</span>
        <span className="text-[#565B57]">{isBnOnly ? 'সে' : 's'}</span>
      </div>
    );
  }

  return (
    <div className="font-mono text-xs sm:text-sm text-[#0F4C3A] font-medium tabular-nums whitespace-nowrap">
      {fmt(parts.hours)}:{fmt(parts.minutes)}:{fmt(parts.seconds)}
      <span className="ml-1 text-[11px] font-normal text-[#565B57]">BST</span>
    </div>
  );
}
