import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { LanguageMode } from '../types/islamic';
import { toBengaliDigits } from '../lib/bstTime';
import { QURAN_PARAS, SURAH_NAMES_BN } from '../data/quranParas';
import {
  fetchQuranPara,
  QuranBookmark,
  QuranDisplayMode,
  QuranParaData,
  QuranReadingProgress,
  readQuranProgress,
  toArabicDigits,
  writeQuranProgress,
} from '../lib/quranApi';

interface QuranViewProps {
  lang: LanguageMode;
  onChangeLang: (mode: LanguageMode) => void;
}

type QuranSubView = 'reader' | 'index' | 'bookmarks';

const BISMILLAH_AR = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
const FONT_SIZE_KEY = 'islamic-time-bd-quran-font-size';

function readStoredFontSize(): number {
  try {
    const raw = Number(window.localStorage.getItem(FONT_SIZE_KEY));
    if (Number.isFinite(raw) && raw >= 22 && raw <= 44) return raw;
  } catch {
    // ignore storage errors
  }
  return 30;
}

export function QuranView({ lang, onChangeLang }: QuranViewProps) {
  const [progress, setProgress] = useState<QuranReadingProgress>(readQuranProgress);
  const [subView, setSubView] = useState<QuranSubView>('index');
  const [selectedPara, setSelectedPara] = useState<number>(() => readQuranProgress().lastPara);
  const [displayMode, setDisplayMode] = useState<QuranDisplayMode>(() =>
    lang === 'en' ? 'ar_en' : 'ar_bn'
  );
  const [arabicFontSize, setArabicFontSize] = useState<number>(readStoredFontSize);
  const [paraData, setParaData] = useState<QuranParaData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState<number>(0);
  const [paraSearch, setParaSearch] = useState<string>('');
  const [ayahSearch, setAyahSearch] = useState<string>('');
  const [pendingScrollAyah, setPendingScrollAyah] = useState<number | null>(null);

  const readerTopRef = useRef<HTMLDivElement | null>(null);

  const updateProgress = (next: QuranReadingProgress) => {
    setProgress(next);
    writeQuranProgress(next);
  };

  // Load Para data whenever entering reader view or changing Para
  useEffect(() => {
    if (subView !== 'reader') return;
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(null);

    fetchQuranPara(selectedPara, controller.signal)
      .then((data) => {
        if (!active) return;
        setParaData(data);
        setLoading(false);
        setProgress((prev) => {
          if (prev.lastPara === selectedPara) return prev;
          const next = { ...prev, lastPara: selectedPara };
          writeQuranProgress(next);
          return next;
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load this Para. Please check your internet connection.'
        );
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [subView, selectedPara, retryToken]);

  // Smooth jump to bookmarked ayah after Para finishes loading
  useEffect(() => {
    if (!loading && paraData && pendingScrollAyah !== null) {
      const el = document.getElementById(`quran-ayah-${pendingScrollAyah}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setPendingScrollAyah(null);
    }
  }, [loading, paraData, pendingScrollAyah]);

  const handleOpenPara = (paraNum: number, scrollToAyah?: number) => {
    setSelectedPara(paraNum);
    setAyahSearch('');
    setSubView('reader');
    if (scrollToAyah) {
      setPendingScrollAyah(scrollToAyah);
    } else {
      window.setTimeout(() => {
        readerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const handleChangeFontSize = (delta: number) => {
    setArabicFontSize((prev) => {
      const next = Math.min(44, Math.max(22, prev + delta));
      try {
        window.localStorage.setItem(FONT_SIZE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleToggleComplete = (paraNum: number) => {
    const exists = progress.completedParas.includes(paraNum);
    const completedParas = exists
      ? progress.completedParas.filter((n) => n !== paraNum)
      : [...progress.completedParas, paraNum].sort((a, b) => a - b);
    updateProgress({ ...progress, completedParas });
  };

  const handleToggleBookmark = (
    globalNumber: number,
    paraNumber: number,
    surahNumber: number,
    numberInSurah: number,
    textBn: string,
    textEn: string
  ) => {
    const exists = progress.bookmarks.some((b) => b.globalNumber === globalNumber);
    const bookmarks: QuranBookmark[] = exists
      ? progress.bookmarks.filter((b) => b.globalNumber !== globalNumber)
      : [
          {
            globalNumber,
            paraNumber,
            surahNumber,
            numberInSurah,
            snippetBn: (textBn || textEn).slice(0, 120),
          },
          ...progress.bookmarks,
        ];
    updateProgress({ ...progress, bookmarks });
  };

  const bookmarkedIds = useMemo(
    () => new Set(progress.bookmarks.map((b) => b.globalNumber)),
    [progress.bookmarks]
  );

  const activeParaMeta = QURAN_PARAS[selectedPara - 1] ?? QURAN_PARAS[0];
  const isCurrentCompleted = progress.completedParas.includes(selectedPara);
  const completedCount = progress.completedParas.length;
  const completedPercent = Math.round((completedCount / 30) * 100);

  const filteredParas = useMemo(() => {
    const q = paraSearch.trim().toLowerCase();
    if (!q) return QURAN_PARAS;
    return QURAN_PARAS.filter((p) => {
      const startSurahBn = (SURAH_NAMES_BN[p.startSurah] ?? '').toLowerCase();
      const endSurahBn = (SURAH_NAMES_BN[p.endSurah] ?? '').toLowerCase();
      return (
        String(p.number) === q ||
        toBengaliDigits(p.number).includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.nameBn.toLowerCase().includes(q) ||
        p.nameAr.includes(q) ||
        startSurahBn.includes(q) ||
        endSurahBn.includes(q)
      );
    });
  }, [paraSearch]);

  const filteredSurahGroups = useMemo(() => {
    if (!paraData) return [];
    const q = ayahSearch.trim().toLowerCase();
    if (!q) return paraData.surahGroups;
    return paraData.surahGroups
      .map((group) => {
        const surahBn = (SURAH_NAMES_BN[group.surah.number] ?? '').toLowerCase();
        const matchesSurah =
          surahBn.includes(q) ||
          group.surah.englishName.toLowerCase().includes(q) ||
          group.surah.nameAr.includes(q);
        const ayahs = group.ayahs.filter(
          (a) =>
            matchesSurah ||
            String(a.numberInSurah) === q ||
            `${a.surahNumber}:${a.numberInSurah}` === q ||
            a.textBn.toLowerCase().includes(q) ||
            a.textEn.toLowerCase().includes(q) ||
            a.textAr.includes(q)
        );
        return { ...group, ayahs };
      })
      .filter((g) => g.ayahs.length > 0);
  }, [paraData, ayahSearch]);

  const totalMatchesInPara = useMemo(
    () => filteredSurahGroups.reduce((acc, g) => acc + g.ayahs.length, 0),
    [filteredSurahGroups]
  );

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[#E0DDD3]">
        <div>
          <div className="text-xs text-[#565B57] flex flex-wrap items-center gap-x-2">
            <span>{lang === 'bn' ? 'আল-কুরআনুল কারীম' : 'Al-Quran Al-Kareem'}</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'bn' ? 'সম্পূর্ণ ৩০ পারা ও ১১৪ সূরা' : 'Complete 30 Paras & 114 Surahs'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#0F4C3A] font-medium">
              {lang === 'bn'
                ? `${toBengaliDigits(completedCount)} / ৩০ পারা সম্পন্ন`
                : `${completedCount} / 30 Paras completed`}
            </span>
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1A1D1B] leading-tight balance">
            {lang === 'bn' ? '৩০ পারা সম্পূর্ণ কুরআন শরীফ' : 'Complete 30-Para Quran Sharif'}
          </h1>
          {lang === 'both' && (
            <p className="bn-display text-xl text-[#565B57] mt-1">
              ৩০ পারা সম্পূর্ণ কুরআন শরীফ — উসমানি আরবি ও বাংলা অনুবাদ
            </p>
          )}
          <p className="mt-2 text-sm text-[#565B57] max-w-2xl">
            {lang === 'bn'
              ? 'যেকোনো পারা নির্বাচন করে আরবি উসমানি হরফে বাংলা ও ইংরেজি অনুবাদসহ পড়ুন। পড়া শেষে পারা সম্পন্ন হিসেবে চিহ্নিত করুন ও আয়াত বুকমার্ক করুন।'
              : 'Read all 30 Paras (Juz 1–30) with clear Uthmani Arabic script, Bengali translation, and English translation. Bookmark ayahs and track your Khatam progress.'}
          </p>

          {/* Subtle Khatam progress track */}
          <div className="mt-4 max-w-sm">
            <div className="h-1.5 w-full rounded-full bg-[#E6E3DA] overflow-hidden">
              <div
                className="h-full bg-[#0F4C3A] transition-all duration-300"
                style={{ width: `${completedPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right-Side Controls: Language + Primary View Switcher */}
        <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F0EFE9] rounded-md" role="group" aria-label="Language display mode">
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
                className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === opt.id ? 'bg-white text-[#1A1D1B] shadow-xs' : 'text-[#565B57] hover:text-[#1A1D1B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSubView('index')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'index'
                  ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white'
                  : 'bg-white border-[#E0DDD3] text-[#1A1D1B] hover:border-[#0F4C3A]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? '৩০ পারা তালিকা' : '30 Paras'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenPara(progress.lastPara)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'reader'
                  ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white'
                  : 'bg-white border-[#E0DDD3] text-[#1A1D1B] hover:border-[#0F4C3A]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {lang === 'bn'
                  ? `পারা ${toBengaliDigits(progress.lastPara)} পড়ুন`
                  : `Read Para ${progress.lastPara}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('bookmarks')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'bookmarks'
                  ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white'
                  : 'bg-white border-[#E0DDD3] text-[#1A1D1B] hover:border-[#0F4C3A]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>
                {lang === 'bn'
                  ? `বুকমার্ক (${toBengaliDigits(progress.bookmarks.length)})`
                  : `Bookmarks (${progress.bookmarks.length})`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* INDEX VIEW: Complete 30-Para Grid */}
      {subView === 'index' && (
        <section className="pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B]">
                {lang === 'bn' ? 'সকল ৩০টি পারা নির্বাচন করুন' : 'Select Any of the 30 Paras'}
              </h2>
              <p className="text-xs text-[#565B57] mt-1">
                {lang === 'bn'
                  ? 'পড়ার জন্য যেকোনো পারার কার্ডে বা ডানদিকের পড়ুন বাটনে ক্লিক করুন।'
                  : 'Click any Para below or its right-side Read button to open the full text.'}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#565B57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={paraSearch}
                onChange={(e) => setParaSearch(e.target.value)}
                placeholder={lang === 'bn' ? 'পারা বা সূরা খুঁজুন...' : 'Search Para or Surah...'}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E0DDD3] rounded-md text-[#1A1D1B] placeholder:text-[#565B57]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]"
              />
            </div>
          </div>

          {filteredParas.length === 0 ? (
            <div className="bg-white border border-[#E0DDD3] rounded-md p-10 text-center text-sm text-[#565B57]">
              {lang === 'bn' ? 'কোনো পারা পাওয়া যায়নি।' : 'No matching Para found.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredParas.map((para) => {
                const isDone = progress.completedParas.includes(para.number);
                const isLast = progress.lastPara === para.number;
                const startName = SURAH_NAMES_BN[para.startSurah] ?? `Surah ${para.startSurah}`;
                const endName = SURAH_NAMES_BN[para.endSurah] ?? `Surah ${para.endSurah}`;
                return (
                  <div
                    key={para.number}
                    className={`bg-white border rounded-md p-4 flex flex-col justify-between transition-colors ${
                      isDone
                        ? 'border-[#0F4C3A]/45 bg-[#F4F8F5]'
                        : isLast
                        ? 'border-[#7A5C2E]/45'
                        : 'border-[#E0DDD3] hover:border-[#0F4C3A]/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-[#565B57]">
                          <span className="font-mono tabular-nums font-medium text-[#0F4C3A]">
                            {lang === 'bn'
                              ? `পারা ${toBengaliDigits(String(para.number).padStart(2, '0'))}`
                              : `Para ${String(para.number).padStart(2, '0')}`}
                          </span>
                          {isDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0F4C3A] font-medium inline-flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                {lang === 'bn' ? 'সম্পন্ন' : 'Completed'}
                              </span>
                            </>
                          )}
                          {!isDone && isLast && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#7A5C2E] font-medium">
                                {lang === 'bn' ? 'সর্বশেষ পঠিত' : 'Last read'}
                              </span>
                            </>
                          )}
                        </div>
                        <span
                          className="font-serif text-xl text-[#1A1D1B] leading-snug shrink-0"
                          dir="rtl"
                          lang="ar"
                        >
                          {para.nameAr}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#1A1D1B]">
                        {lang === 'bn' ? para.nameBn : para.nameEn}
                      </h3>
                      {lang === 'both' && (
                        <div className="bn-text text-sm text-[#565B57] mt-0.5">{para.nameBn}</div>
                      )}
                      <div className="mt-2 text-xs text-[#565B57] tabular-nums">
                        {lang === 'bn'
                          ? `${startName} (${toBengaliDigits(para.startAyah)}) — ${endName} (${toBengaliDigits(para.endAyah)})`
                          : `Surah ${para.startSurah}:${para.startAyah} – ${para.endSurah}:${para.endAyah}`}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E0DDD3]/80 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(para.number)}
                        className="text-xs font-medium text-[#565B57] hover:text-[#0F4C3A] transition-colors cursor-pointer"
                      >
                        {isDone
                          ? lang === 'bn'
                            ? 'অসমাপ্ত করুন'
                            : 'Mark unread'
                          : lang === 'bn'
                          ? 'সম্পন্ন চিহ্নিত করুন'
                          : 'Mark read'}
                      </button>

                      {/* Right-side Read button for each Para */}
                      <button
                        type="button"
                        onClick={() => handleOpenPara(para.number)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{lang === 'bn' ? 'পড়ুন' : 'Read'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* BOOKMARKS VIEW */}
      {subView === 'bookmarks' && (
        <section className="pt-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B]">
                {lang === 'bn' ? 'সংরক্ষিত আয়াত (বুকমার্ক)' : 'Saved Ayah Bookmarks'}
              </h2>
              <p className="text-xs text-[#565B57] mt-1">
                {lang === 'bn'
                  ? 'আপনার ব্রাউজারে সংরক্ষিত আয়াতসমূহ।'
                  : 'Bookmarks are saved locally in your browser.'}
              </p>
            </div>
          </div>

          {progress.bookmarks.length === 0 ? (
            <div className="bg-white border border-[#E0DDD3] rounded-md p-10 text-center">
              <p className="text-sm text-[#565B57]">
                {lang === 'bn'
                  ? 'এখনো কোনো আয়াত বুকমার্ক করা হয়নি। যেকোনো পারা পড়ে বুকমার্ক আইকনে ক্লিক করুন।'
                  : 'No ayahs bookmarked yet. Open any Para and click the bookmark icon beside a verse.'}
              </p>
              <button
                type="button"
                onClick={() => handleOpenPara(progress.lastPara)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'পড়া শুরু করুন' : 'Start reading'}</span>
              </button>
            </div>
          ) : (
            <div className="bg-white border border-[#E0DDD3] rounded-md divide-y divide-[#E0DDD3]">
              {progress.bookmarks.map((bm) => {
                const surahBn = SURAH_NAMES_BN[bm.surahNumber] ?? `Surah ${bm.surahNumber}`;
                return (
                  <div
                    key={bm.globalNumber}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-[#565B57] tabular-nums flex flex-wrap items-center gap-x-2">
                        <span className="text-[#0F4C3A] font-medium">
                          {lang === 'bn'
                            ? `পারা ${toBengaliDigits(bm.paraNumber)}`
                            : `Para ${bm.paraNumber}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'bn'
                            ? `${surahBn} (${toBengaliDigits(bm.surahNumber)}:${toBengaliDigits(bm.numberInSurah)})`
                            : `Surah ${bm.surahNumber}:${bm.numberInSurah}`}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#1A1D1B] bn-text line-clamp-2">
                        {bm.snippetBn}...
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenPara(bm.paraNumber, bm.globalNumber)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md whitespace-nowrap cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{lang === 'bn' ? 'আয়াতে যান' : 'Open Ayah'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateProgress({
                            ...progress,
                            bookmarks: progress.bookmarks.filter((x) => x.globalNumber !== bm.globalNumber),
                          })
                        }
                        className="inline-flex items-center justify-center w-9 h-9 border border-[#E0DDD3] rounded-md text-[#565B57] hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* READER VIEW */}
      {subView === 'reader' && (
        <section ref={readerTopRef} className="pt-8 scroll-mt-20">
          {/* Reader Toolbar */}
          <div className="bg-white border border-[#E0DDD3] rounded-md p-4 sm:p-5 mb-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Para Selector & Arrows */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedPara <= 1}
                  onClick={() => handleOpenPara(selectedPara - 1)}
                  className="inline-flex items-center justify-center w-9 h-9 border border-[#E0DDD3] rounded-md text-[#1A1D1B] hover:border-[#0F4C3A] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                  aria-label="Previous Para"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <select
                  value={selectedPara}
                  onChange={(e) => handleOpenPara(Number(e.target.value))}
                  aria-label="Select Para"
                  className="flex-1 sm:flex-none sm:min-w-[230px] px-3 py-2 text-sm font-medium bg-[#F8F8F5] border border-[#E0DDD3] rounded-md text-[#1A1D1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] cursor-pointer"
                >
                  {QURAN_PARAS.map((p) => (
                    <option key={p.number} value={p.number}>
                      {lang === 'bn'
                        ? `পারা ${toBengaliDigits(p.number)} — ${p.nameBn}`
                        : `Para ${p.number} — ${p.nameEn}`}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={selectedPara >= 30}
                  onClick={() => handleOpenPara(selectedPara + 1)}
                  className="inline-flex items-center justify-center w-9 h-9 border border-[#E0DDD3] rounded-md text-[#1A1D1B] hover:border-[#0F4C3A] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                  aria-label="Next Para"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Right-Side Font Size & Complete Toggle */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center border border-[#E0DDD3] rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() => handleChangeFontSize(-2)}
                    className="w-9 h-9 inline-flex items-center justify-center text-[#1A1D1B] hover:bg-[#F0EFE9] cursor-pointer"
                    aria-label="Decrease Arabic font size"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2.5 text-xs font-mono tabular-nums text-[#565B57] border-x border-[#E0DDD3]">
                    {arabicFontSize}px
                  </span>
                  <button
                    type="button"
                    onClick={() => handleChangeFontSize(2)}
                    className="w-9 h-9 inline-flex items-center justify-center text-[#1A1D1B] hover:bg-[#F0EFE9] cursor-pointer"
                    aria-label="Increase Arabic font size"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleComplete(selectedPara)}
                  className={`inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrentCompleted
                      ? 'bg-[#EBF2EE] border-[#0F4C3A] text-[#0F4C3A]'
                      : 'bg-white border-[#E0DDD3] text-[#1A1D1B] hover:border-[#0F4C3A]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {isCurrentCompleted
                      ? lang === 'bn'
                        ? 'পারা সম্পন্ন হয়েছে'
                        : 'Para completed'
                      : lang === 'bn'
                      ? 'সম্পন্ন চিহ্নিত করুন'
                      : 'Mark completed'}
                  </span>
                </button>
              </div>
            </div>

            {/* Translation Mode & Search inside Para */}
            <div className="pt-3 border-t border-[#E0DDD3]/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F0EFE9] rounded-md self-start" role="group" aria-label="Translation display">
                {(
                  [
                    { id: 'ar_bn', label: lang === 'bn' ? 'আরবি + বাংলা' : 'Arabic + BN' },
                    { id: 'ar_en', label: lang === 'bn' ? 'আরবি + EN' : 'Arabic + EN' },
                    { id: 'ar_both', label: lang === 'bn' ? 'আরবি + উভয়' : 'All Three' },
                    { id: 'ar_only', label: lang === 'bn' ? 'শুধু আরবি' : 'Arabic Only' },
                  ] as { id: QuranDisplayMode; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setDisplayMode(mode.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      displayMode === mode.id
                        ? 'bg-white text-[#1A1D1B] shadow-xs'
                        : 'text-[#565B57] hover:text-[#1A1D1B]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-[#565B57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={ayahSearch}
                  onChange={(e) => setAyahSearch(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'এই পারার মধ্যে খুঁজুন...'
                      : 'Search inside this Para...'
                  }
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F8F5] border border-[#E0DDD3] rounded-md text-[#1A1D1B] placeholder:text-[#565B57]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]"
                />
              </div>
            </div>
          </div>

          {/* Active Para Title Banner */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
            <div>
              <div className="text-xs text-[#565B57] tabular-nums flex flex-wrap items-center gap-x-2">
                <span className="text-[#0F4C3A] font-medium">
                  {lang === 'bn'
                    ? `পারা ${toBengaliDigits(activeParaMeta.number)} / ৩০`
                    : `Para ${activeParaMeta.number} of 30`}
                </span>
                {paraData && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {lang === 'bn'
                        ? `মোট ${toBengaliDigits(paraData.totalAyahs)} আয়াত`
                        : `${paraData.totalAyahs} ayahs`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {lang === 'bn'
                        ? `পৃষ্ঠা ${toBengaliDigits(paraData.startPage)}–${toBengaliDigits(paraData.endPage)}`
                        : `Mushaf pp. ${paraData.startPage}–${paraData.endPage}`}
                    </span>
                  </>
                )}
              </div>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B]">
                {lang === 'bn' ? activeParaMeta.nameBn : activeParaMeta.nameEn}
              </h2>
            </div>

            <div className="font-serif text-3xl sm:text-4xl text-[#0F4C3A]" dir="rtl" lang="ar">
              {activeParaMeta.nameAr}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="bg-white border border-[#E0DDD3] rounded-md p-14 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-7 h-7 text-[#0F4C3A] animate-spin" />
              <div className="text-sm font-medium text-[#1A1D1B]">
                {lang === 'bn'
                  ? `পারা ${toBengaliDigits(selectedPara)} লোড হচ্ছে...`
                  : `Loading Para ${selectedPara}...`}
              </div>
              <p className="text-xs text-[#565B57] max-w-sm">
                {lang === 'bn'
                  ? 'উসমানি আরবি, বাংলা ও ইংরেজি অনুবাদসহ সম্পূর্ণ পারা সংগ্রহ করা হচ্ছে।'
                  : 'Fetching complete Uthmani Arabic, Bengali, and English verses.'}
              </p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="bg-white border border-[#E0DDD3] rounded-md p-10 text-center">
              <p className="text-sm font-medium text-[#1A1D1B]">
                {lang === 'bn'
                  ? 'দুঃখিত, এই পারা লোড করা যায়নি।'
                  : 'Could not load this Para right now.'}
              </p>
              <p className="mt-1.5 text-xs text-[#565B57] max-w-md mx-auto">{error}</p>
              <button
                type="button"
                onClick={() => setRetryToken((t) => t + 1)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}</span>
              </button>
            </div>
          )}

          {/* Loaded Quran Sheet */}
          {!loading && !error && paraData && (
            <>
              {ayahSearch.trim() && (
                <div className="mb-3 text-xs text-[#565B57] px-1 tabular-nums">
                  {lang === 'bn'
                    ? `${toBengaliDigits(totalMatchesInPara)}টি আয়াত পাওয়া গেছে`
                    : `${totalMatchesInPara} matching ayah(s)`}
                </div>
              )}

              {filteredSurahGroups.length === 0 ? (
                <div className="bg-white border border-[#E0DDD3] rounded-md p-10 text-center text-sm text-[#565B57]">
                  {lang === 'bn'
                    ? 'এই পারায় আপনার অনুসন্ধানের সাথে মিলে যায় এমন কোনো আয়াত পাওয়া যায়নি।'
                    : 'No matching ayahs found in this Para.'}
                </div>
              ) : (
                <div className="space-y-8">
                  {filteredSurahGroups.map((group) => {
                    const surahBn = SURAH_NAMES_BN[group.surah.number] ?? group.surah.englishName;
                    const showBismillah =
                      group.startsSurahHere &&
                      group.surah.number !== 1 &&
                      group.surah.number !== 9;
                    const revLabel =
                      group.surah.revelationType === 'Meccan'
                        ? lang === 'bn'
                          ? 'মক্কী'
                          : 'Meccan'
                        : lang === 'bn'
                        ? 'মাদানী'
                        : 'Medinan';

                    return (
                      <article
                        key={`${paraData.paraNumber}-${group.surah.number}`}
                        className="bg-white border border-[#E0DDD3] rounded-md overflow-hidden"
                      >
                        {/* Surah Header */}
                        <div className="px-5 sm:px-8 py-6 bg-[#F4F3EE] border-b border-[#E0DDD3] text-center">
                          <div className="text-xs text-[#565B57] tabular-nums flex flex-wrap items-center justify-center gap-x-2">
                            <span>
                              {lang === 'bn'
                                ? `সূরা ${toBengaliDigits(group.surah.number)}`
                                : `Surah ${group.surah.number}`}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{revLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {lang === 'bn'
                                ? `${toBengaliDigits(group.surah.numberOfAyahs)} আয়াত`
                                : `${group.surah.numberOfAyahs} ayahs`}
                            </span>
                          </div>
                          <div
                            className="mt-2 font-serif text-3xl sm:text-4xl text-[#0F4C3A]"
                            dir="rtl"
                            lang="ar"
                          >
                            {group.surah.nameAr}
                          </div>
                          <div className="mt-1 font-display text-2xl font-semibold text-[#1A1D1B]">
                            {lang === 'bn' ? surahBn : group.surah.englishName}
                          </div>
                          {lang === 'both' && (
                            <div className="bn-text text-sm text-[#565B57]">
                              {surahBn} · {group.surah.englishNameTranslation}
                            </div>
                          )}
                          {showBismillah && (
                            <div
                              className="quran-bismillah mt-4 pt-4 border-t border-[#E0DDD3] text-2xl sm:text-3xl text-[#1A1D1B]"
                              dir="rtl"
                              lang="ar"
                            >
                              {BISMILLAH_AR}
                            </div>
                          )}
                        </div>

                        {/* Ayah List */}
                        <div className="divide-y divide-[#E8E5DC]">
                          {group.ayahs.map((ayah) => {
                            const isBookmarked = bookmarkedIds.has(ayah.globalNumber);
                            return (
                              <div
                                key={ayah.globalNumber}
                                id={`quran-ayah-${ayah.globalNumber}`}
                                className="px-5 sm:px-8 py-6 hover:bg-[#FAF9F6] transition-colors"
                              >
                                <div className="flex items-center justify-between gap-3 mb-4">
                                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#565B57] tabular-nums">
                                    <span className="font-mono font-medium text-[#0F4C3A]">
                                      {lang === 'bn'
                                        ? `${toBengaliDigits(ayah.surahNumber)}:${toBengaliDigits(ayah.numberInSurah)}`
                                        : `${ayah.surahNumber}:${ayah.numberInSurah}`}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {lang === 'bn'
                                        ? `পৃষ্ঠা ${toBengaliDigits(ayah.page)}`
                                        : `Page ${ayah.page}`}
                                    </span>
                                    {ayah.isSajda && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-[#7A5C2E] font-semibold">
                                          {lang === 'bn' ? 'সিজদাহ আয়াত' : 'Sajdah'}
                                        </span>
                                      </>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleBookmark(
                                        ayah.globalNumber,
                                        paraData.paraNumber,
                                        ayah.surahNumber,
                                        ayah.numberInSurah,
                                        ayah.textBn,
                                        ayah.textEn
                                      )
                                    }
                                    className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-sm transition-colors cursor-pointer ${
                                      isBookmarked
                                        ? 'text-[#7A5C2E] bg-[#F6F0E4]'
                                        : 'text-[#565B57] hover:text-[#0F4C3A] hover:bg-[#F0EFE9]'
                                    }`}
                                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark ayah'}
                                  >
                                    <Bookmark
                                      className="w-3.5 h-3.5"
                                      fill={isBookmarked ? 'currentColor' : 'none'}
                                    />
                                    <span className="hidden sm:inline">
                                      {isBookmarked
                                        ? lang === 'bn'
                                          ? 'সংরক্ষিত'
                                          : 'Saved'
                                        : lang === 'bn'
                                        ? 'বুকমার্ক'
                                        : 'Save'}
                                    </span>
                                  </button>
                                </div>

                                {/* Uthmani Arabic Verse */}
                                <p
                                  className="quran-arabic text-[#1A1D1B]"
                                  style={{ fontSize: `${arabicFontSize}px` }}
                                  dir="rtl"
                                  lang="ar"
                                >
                                  {ayah.textAr}{' '}
                                  <span className="text-[#0F4C3A] text-[0.78em] font-normal whitespace-nowrap">
                                    ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                                  </span>
                                </p>

                                {/* Bengali Translation */}
                                {(displayMode === 'ar_bn' || displayMode === 'ar_both') && ayah.textBn && (
                                  <p className="mt-4 text-[15.5px] sm:text-base leading-[1.85] text-[#252A27] bn-text max-w-4xl">
                                    {ayah.textBn}
                                  </p>
                                )}

                                {/* English Translation */}
                                {(displayMode === 'ar_en' || displayMode === 'ar_both') && ayah.textEn && (
                                  <p
                                    className={`${
                                      displayMode === 'ar_both' ? 'mt-2.5 text-sm text-[#565B57]' : 'mt-4 text-[15.5px] text-[#252A27]'
                                    } leading-relaxed max-w-4xl`}
                                  >
                                    {ayah.textEn}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Bottom Para Navigation */}
              <div className="mt-8 pt-6 border-t border-[#E0DDD3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={selectedPara <= 1}
                  onClick={() => handleOpenPara(selectedPara - 1)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-white border border-[#E0DDD3] rounded-md text-[#1A1D1B] hover:border-[#0F4C3A] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>
                    {selectedPara > 1
                      ? lang === 'bn'
                        ? `পূর্বের পারা (${toBengaliDigits(selectedPara - 1)})`
                        : `Previous Para (${selectedPara - 1})`
                      : lang === 'bn'
                      ? 'প্রথম পারা'
                      : 'First Para'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleComplete(selectedPara)}
                  className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    isCurrentCompleted
                      ? 'bg-[#EBF2EE] text-[#0F4C3A] border border-[#0F4C3A]'
                      : 'bg-[#0F4C3A] text-white hover:bg-[#0B3B2D]'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isCurrentCompleted
                      ? lang === 'bn'
                        ? `পারা ${toBengaliDigits(selectedPara)} সম্পন্ন`
                        : `Para ${selectedPara} Completed`
                      : lang === 'bn'
                      ? `পারা ${toBengaliDigits(selectedPara)} সম্পন্ন চিহ্নিত করুন`
                      : `Mark Para ${selectedPara} Complete`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={selectedPara >= 30}
                  onClick={() => handleOpenPara(selectedPara + 1)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-white border border-[#E0DDD3] rounded-md text-[#1A1D1B] hover:border-[#0F4C3A] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <span>
                    {selectedPara < 30
                      ? lang === 'bn'
                        ? `পরবর্তী পারা (${toBengaliDigits(selectedPara + 1)})`
                        : `Next Para (${selectedPara + 1})`
                      : lang === 'bn'
                      ? 'শেষ পারা'
                      : 'Last Para'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
