export type QuranDisplayMode = 'ar_bn' | 'ar_en' | 'ar_both' | 'ar_only';

export interface QuranSurahMeta {
  number: number;
  nameAr: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface QuranAyah {
  globalNumber: number;
  numberInSurah: number;
  surahNumber: number;
  juz: number;
  page: number;
  ruku: number;
  textAr: string;
  textBn: string;
  textEn: string;
  isSajda: boolean;
}

export interface QuranSurahGroup {
  surah: QuranSurahMeta;
  startsSurahHere: boolean; // True when ayah 1 is included in this Para
  ayahs: QuranAyah[];
}

export interface QuranParaData {
  paraNumber: number;
  surahGroups: QuranSurahGroup[];
  totalAyahs: number;
  startPage: number;
  endPage: number;
}

export interface QuranBookmark {
  globalNumber: number;
  paraNumber: number;
  surahNumber: number;
  numberInSurah: number;
  snippetBn: string;
}

export interface QuranReadingProgress {
  lastPara: number;
  completedParas: number[];
  bookmarks: QuranBookmark[];
}

interface RawApiAyah {
  number: number;
  text: string;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
  };
  numberInSurah: number;
  juz: number;
  page: number;
  ruku: number;
  sajda: boolean | { id: number; recommended?: boolean; obligatory?: boolean };
}

interface RawApiJuzResponse {
  code: number;
  status: string;
  data: {
    number: number;
    ayahs: RawApiAyah[];
  };
}

const PROGRESS_STORAGE_KEY = 'islamic-time-bd-quran-progress';
const PARA_CACHE_PREFIX = 'islamic-time-bd-quran-juz-v1-';

// Standard Uthmani Bismillah prefix emitted by api.alquran.cloud on ayah 1 of surahs 2–114 (except 9)
const BISMILLAH_PREFIXES = [
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
];

function stripLeadingBismillah(text: string, surahNumber: number, numberInSurah: number): string {
  const cleanText = text.replace(/^\uFEFF/, '').trim();
  // Keep Bismillah inside Surah Al-Fatihah (1:1) where it is the first ayah
  if (surahNumber === 1 || surahNumber === 9 || numberInSurah !== 1) {
    return cleanText;
  }
  for (const prefix of BISMILLAH_PREFIXES) {
    if (cleanText.startsWith(prefix)) {
      return cleanText.slice(prefix.length).trim();
    }
  }
  // Fallback: match the first 4 words if diacritics variant differs slightly
  const stripped = cleanText.replace(/^ب[\u064B-\u065F\u0670]*س[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s+[ٱا]ل[\u064B-\u065F\u0670\u0651]*ل[\u064B-\u065F\u0670\u0651]*ه[\u064B-\u065F\u0670]*\s+[ٱا]لر[\u064B-\u065F\u0670\u0651\u0640]*ح[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670\u0640]*ن[\u064B-\u065F\u0670]*\s+[ٱا]لر[\u064B-\u065F\u0670\u0651\u0640]*ح[\u064B-\u065F\u0670]*ي[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s*/, '');
  return stripped.trim() || cleanText;
}

const memoryCache = new Map<number, QuranParaData>();

function readCachedPara(paraNumber: number): QuranParaData | null {
  const inMem = memoryCache.get(paraNumber);
  if (inMem) return inMem;
  try {
    const raw = window.localStorage.getItem(`${PARA_CACHE_PREFIX}${paraNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuranParaData;
    if (parsed && parsed.paraNumber === paraNumber && Array.isArray(parsed.surahGroups) && parsed.surahGroups.length > 0) {
      memoryCache.set(paraNumber, parsed);
      return parsed;
    }
  } catch {
    // ignore storage read failures
  }
  return null;
}

function writeCachedPara(data: QuranParaData): void {
  memoryCache.set(data.paraNumber, data);
  try {
    window.localStorage.setItem(`${PARA_CACHE_PREFIX}${data.paraNumber}`, JSON.stringify(data));
  } catch {
    // Storage quota exceeded: clear oldest cached paras safely while keeping in-memory cache intact
    try {
      for (let i = 1; i <= 30; i++) {
        if (i !== data.paraNumber) {
          window.localStorage.removeItem(`${PARA_CACHE_PREFIX}${i}`);
        }
      }
      window.localStorage.setItem(`${PARA_CACHE_PREFIX}${data.paraNumber}`, JSON.stringify(data));
    } catch {
      // ignore if storage is unavailable
    }
  }
}

async function fetchJuzEdition(paraNumber: number, edition: string, signal?: AbortSignal): Promise<RawApiAyah[]> {
  const url = `https://api.alquran.cloud/v1/juz/${paraNumber}/${edition}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} while loading ${edition} for Para ${paraNumber}`);
  }
  const json = (await res.json()) as RawApiJuzResponse;
  if (!json || json.code !== 200 || !json.data || !Array.isArray(json.data.ayahs)) {
    throw new Error(`Invalid response payload for Para ${paraNumber} (${edition})`);
  }
  return json.data.ayahs;
}

export async function fetchQuranPara(paraNumber: number, signal?: AbortSignal): Promise<QuranParaData> {
  if (paraNumber < 1 || paraNumber > 30 || !Number.isInteger(paraNumber)) {
    throw new Error('Para number must be between 1 and 30.');
  }

  const cached = readCachedPara(paraNumber);
  if (cached) return cached;

  const [arAyahs, bnAyahs, enAyahs] = await Promise.all([
    fetchJuzEdition(paraNumber, 'quran-uthmani', signal),
    fetchJuzEdition(paraNumber, 'bn.bengali', signal),
    fetchJuzEdition(paraNumber, 'en.sahih', signal),
  ]);

  const bnMap = new Map<number, string>();
  for (const a of bnAyahs) bnMap.set(a.number, a.text);

  const enMap = new Map<number, string>();
  for (const a of enAyahs) enMap.set(a.number, a.text);

  const surahGroups: QuranSurahGroup[] = [];
  let currentGroup: QuranSurahGroup | null = null;
  let startPage = Infinity;
  let endPage = 0;

  for (const raw of arAyahs) {
    const surahNum = raw.surah.number;
    const isSajda = typeof raw.sajda === 'boolean' ? raw.sajda : Boolean(raw.sajda && raw.sajda.id);
    const cleanedAr = stripLeadingBismillah(raw.text, surahNum, raw.numberInSurah);

    if (raw.page < startPage) startPage = raw.page;
    if (raw.page > endPage) endPage = raw.page;

    const ayah: QuranAyah = {
      globalNumber: raw.number,
      numberInSurah: raw.numberInSurah,
      surahNumber: surahNum,
      juz: raw.juz,
      page: raw.page,
      ruku: raw.ruku,
      textAr: cleanedAr,
      textBn: (bnMap.get(raw.number) ?? '').trim(),
      textEn: (enMap.get(raw.number) ?? '').trim(),
      isSajda,
    };

    if (!currentGroup || currentGroup.surah.number !== surahNum) {
      currentGroup = {
        surah: {
          number: surahNum,
          nameAr: raw.surah.name,
          englishName: raw.surah.englishName,
          englishNameTranslation: raw.surah.englishNameTranslation,
          numberOfAyahs: raw.surah.numberOfAyahs,
          revelationType: raw.surah.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
        },
        startsSurahHere: raw.numberInSurah === 1,
        ayahs: [ayah],
      };
      surahGroups.push(currentGroup);
    } else {
      currentGroup.ayahs.push(ayah);
    }
  }

  const paraData: QuranParaData = {
    paraNumber,
    surahGroups,
    totalAyahs: arAyahs.length,
    startPage: Number.isFinite(startPage) ? startPage : 0,
    endPage,
  };

  writeCachedPara(paraData);
  return paraData;
}

export function readQuranProgress(): QuranReadingProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<QuranReadingProgress>;
      const lastPara =
        typeof parsed.lastPara === 'number' && parsed.lastPara >= 1 && parsed.lastPara <= 30
          ? parsed.lastPara
          : 1;
      const completedParas = Array.isArray(parsed.completedParas)
        ? parsed.completedParas.filter((n) => typeof n === 'number' && n >= 1 && n <= 30)
        : [];
      const bookmarks = Array.isArray(parsed.bookmarks)
        ? parsed.bookmarks.filter(
            (b) =>
              b &&
              typeof b.globalNumber === 'number' &&
              typeof b.paraNumber === 'number' &&
              typeof b.surahNumber === 'number' &&
              typeof b.numberInSurah === 'number'
          )
        : [];
      return { lastPara, completedParas, bookmarks };
    }
  } catch {
    // ignore storage errors
  }
  return { lastPara: 1, completedParas: [], bookmarks: [] };
}

export function writeQuranProgress(progress: QuranReadingProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function toArabicDigits(value: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}
