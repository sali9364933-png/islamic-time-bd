import { EventCategoryId, ResolvedEvent } from '../types/islamic';

export interface EventTheme {
  id: string;
  labelEn: string;
  labelBn: string;
  image: string;
  imageAlt: string;
  gradientBg: string; // CSS linear-gradient scrim over image
  solidFallback: string; // Tailwind/hex base color behind image
  accentColor: string; // Subtle refined accent for dividers, active slider, theme label
  accentSoftBg: string; // Translucent wash for buttons/borders
  controlBarBg: string; // Scrubber bar surface color
  patternOpacity: number;
}

const HERO_MOSQUE = '/src/assets/images/hero_crescent_dawn_1798538903388.jpg';
const TWILIGHT_ARCH = '/src/assets/images/twilight_crescent_arch_1798538906231.jpg';
const COURTYARD_ARCHES = '/src/assets/images/mosque_courtyard_1798538905125.jpg';
const ALMANAC_ASTROLABE = '/src/assets/images/almanac_manuscript_1798538905829.jpg';

export const CATEGORY_THEMES: Record<EventCategoryId, EventTheme> = {
  ramadan_fasting: {
    id: 'ramadan',
    labelEn: 'Ramadan Theme',
    labelBn: 'রমজান থিম',
    image: TWILIGHT_ARCH,
    imageAlt: 'Pointed stone arch framing a slender crescent moon and brass lantern at twilight',
    gradientBg:
      'linear-gradient(125deg, rgba(10, 26, 28, 0.90) 0%, rgba(18, 46, 44, 0.72) 52%, rgba(34, 24, 38, 0.78) 100%)',
    solidFallback: '#0E2224',
    accentColor: '#E8C982',
    accentSoftBg: 'rgba(232, 201, 130, 0.16)',
    controlBarBg: 'rgba(9, 21, 22, 0.76)',
    patternOpacity: 0.1,
  },
  eid_celebrations: {
    id: 'eid',
    labelEn: 'Eid Celebration Theme',
    labelBn: 'ঈদ উৎসব থিম',
    image: HERO_MOSQUE,
    imageAlt: 'Serene dawn mosque skyline reflected in still water beneath a crescent moon',
    gradientBg:
      'linear-gradient(125deg, rgba(8, 38, 28, 0.90) 0%, rgba(16, 66, 49, 0.72) 55%, rgba(28, 56, 39, 0.78) 100%)',
    solidFallback: '#0A2E22',
    accentColor: '#F2D28B',
    accentSoftBg: 'rgba(242, 210, 139, 0.18)',
    controlBarBg: 'rgba(7, 29, 22, 0.78)',
    patternOpacity: 0.11,
  },
  hajj_qurbani: {
    id: 'hajj',
    labelEn: 'Hajj & Qurbani Theme',
    labelBn: 'হজ ও কুরবানি থিম',
    image: COURTYARD_ARCHES,
    imageAlt: 'Symmetrical limestone Islamic arches bathed in calm golden morning light',
    gradientBg:
      'linear-gradient(125deg, rgba(31, 24, 17, 0.92) 0%, rgba(56, 43, 29, 0.74) 55%, rgba(74, 54, 34, 0.76) 100%)',
    solidFallback: '#211912',
    accentColor: '#E8C37D',
    accentSoftBg: 'rgba(232, 195, 125, 0.16)',
    controlBarBg: 'rgba(25, 19, 14, 0.78)',
    patternOpacity: 0.09,
  },
  special_nights: {
    id: 'special_night',
    labelEn: 'Sacred Night Theme',
    labelBn: 'বরকতময় রজনী থিম',
    image: TWILIGHT_ARCH,
    imageAlt: 'Deep twilight sky with a delicate crescent moon seen through a stone archway',
    gradientBg:
      'linear-gradient(125deg, rgba(10, 18, 36, 0.92) 0%, rgba(19, 34, 62, 0.74) 55%, rgba(28, 37, 68, 0.80) 100%)',
    solidFallback: '#0B1426',
    accentColor: '#D6E0F5',
    accentSoftBg: 'rgba(214, 224, 245, 0.16)',
    controlBarBg: 'rgba(8, 15, 29, 0.78)',
    patternOpacity: 0.11,
  },
  sunnah_fasting: {
    id: 'sunnah_fast',
    labelEn: 'Sunnah Fasting Theme',
    labelBn: 'সুন্নাহ রোজা থিম',
    image: COURTYARD_ARCHES,
    imageAlt: 'Peaceful stone mosque courtyard arches with morning shadows',
    gradientBg:
      'linear-gradient(125deg, rgba(19, 36, 30, 0.90) 0%, rgba(30, 56, 46, 0.74) 55%, rgba(41, 68, 54, 0.78) 100%)',
    solidFallback: '#162922',
    accentColor: '#DFCCA0',
    accentSoftBg: 'rgba(223, 204, 160, 0.16)',
    controlBarBg: 'rgba(14, 27, 22, 0.78)',
    patternOpacity: 0.08,
  },
  months_new_year: {
    id: 'new_month',
    labelEn: 'Lunar Month Theme',
    labelBn: 'চান্দ্র মাস ও নববর্ষ থিম',
    image: HERO_MOSQUE,
    imageAlt: 'Quiet pre-dawn mosque silhouettes under a slender new crescent moon',
    gradientBg:
      'linear-gradient(125deg, rgba(15, 29, 34, 0.90) 0%, rgba(24, 49, 56, 0.72) 55%, rgba(34, 62, 66, 0.78) 100%)',
    solidFallback: '#112126',
    accentColor: '#E3C992',
    accentSoftBg: 'rgba(227, 201, 146, 0.16)',
    controlBarBg: 'rgba(12, 24, 28, 0.78)',
    patternOpacity: 0.09,
  },
  historical: {
    id: 'history',
    labelEn: 'Islamic History Theme',
    labelBn: 'ইসলামি ইতিহাস থিম',
    image: ALMANAC_ASTROLABE,
    imageAlt: 'Antique brass astrolabe beside a linen-bound astronomical almanac',
    gradientBg:
      'linear-gradient(125deg, rgba(27, 23, 18, 0.92) 0%, rgba(48, 40, 31, 0.76) 55%, rgba(62, 50, 36, 0.80) 100%)',
    solidFallback: '#1E1914',
    accentColor: '#E0BE80',
    accentSoftBg: 'rgba(224, 190, 128, 0.16)',
    controlBarBg: 'rgba(21, 18, 14, 0.80)',
    patternOpacity: 0.08,
  },
  cultural: {
    id: 'cultural',
    labelEn: 'Community & Jumu’ah Theme',
    labelBn: 'জুমুআহ ও সাংস্কৃতিক থিম',
    image: ALMANAC_ASTROLABE,
    imageAlt: 'Classical scholarly almanac and brass astrolabe in soft morning light',
    gradientBg:
      'linear-gradient(125deg, rgba(14, 34, 27, 0.92) 0%, rgba(23, 53, 42, 0.75) 55%, rgba(33, 66, 53, 0.80) 100%)',
    solidFallback: '#10241D',
    accentColor: '#E6D2A2',
    accentSoftBg: 'rgba(230, 210, 162, 0.16)',
    controlBarBg: 'rgba(10, 26, 20, 0.78)',
    patternOpacity: 0.08,
  },
};

export function getEventTheme(event: ResolvedEvent): EventTheme {
  // Specific theme overrides for iconic occasions so Eid al-Fitr, Eid al-Adha, Ashura & Jumu'ah feel distinct
  if (event.templateId === 'eid-al-adha') {
    return {
      ...CATEGORY_THEMES.eid_celebrations,
      id: 'eid-adha',
      labelEn: 'Eid al-Adha & Qurbani Theme',
      labelBn: 'ঈদুল আজহা ও কুরবানি থিম',
      image: COURTYARD_ARCHES,
      gradientBg:
        'linear-gradient(125deg, rgba(24, 29, 20, 0.91) 0%, rgba(44, 51, 32, 0.74) 52%, rgba(74, 53, 30, 0.78) 100%)',
      accentColor: '#F2CC82',
      controlBarBg: 'rgba(19, 23, 16, 0.80)',
    };
  }
  if (event.templateId === 'day-of-ashura' || event.templateId === 'tasua-ashura') {
    return {
      ...CATEGORY_THEMES.sunnah_fasting,
      id: 'ashura',
      labelEn: 'Muharram & Ashura Theme',
      labelBn: 'মুহাররম ও আশুরা থিম',
      image: TWILIGHT_ARCH,
      gradientBg:
        'linear-gradient(125deg, rgba(16, 22, 26, 0.93) 0%, rgba(28, 36, 42, 0.78) 55%, rgba(40, 36, 34, 0.82) 100%)',
      accentColor: '#D8CDB8',
      controlBarBg: 'rgba(12, 17, 20, 0.82)',
    };
  }
  if (event.templateId === 'recurring-jumuah' || event.templateId === 'jumuatul-wida-note') {
    return {
      ...CATEGORY_THEMES.cultural,
      id: 'jumuah',
      labelEn: 'Blessed Jumu’ah Theme',
      labelBn: 'পবিত্র জুমুআহ থিম',
      image: HERO_MOSQUE,
      gradientBg:
        'linear-gradient(125deg, rgba(10, 36, 30, 0.90) 0%, rgba(17, 58, 48, 0.72) 55%, rgba(28, 72, 58, 0.76) 100%)',
      accentColor: '#EBD399',
      controlBarBg: 'rgba(8, 28, 23, 0.78)',
    };
  }
  if (event.recurrenceKind === 'ayyam_al_beed') {
    return {
      ...CATEGORY_THEMES.sunnah_fasting,
      id: 'ayyam-al-beed',
      labelEn: 'Ayyam al-Beed Full-Moon Theme',
      labelBn: 'আইয়্যামে বীয (পূর্ণিমা) থিম',
      image: TWILIGHT_ARCH,
      gradientBg:
        'linear-gradient(125deg, rgba(15, 25, 36, 0.91) 0%, rgba(26, 42, 58, 0.73) 55%, rgba(39, 54, 68, 0.78) 100%)',
      accentColor: '#E2E8F0',
      controlBarBg: 'rgba(11, 19, 28, 0.78)',
    };
  }

  return CATEGORY_THEMES[event.category];
}
