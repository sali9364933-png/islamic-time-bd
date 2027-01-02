import { EventCategoryId, ResolvedEvent } from '../types/islamic';

export interface EventTheme {
  id: string;
  labelEn: string;
  labelBn: string;
  motif: 'crescent_star' | 'octagram' | 'arch_moon';
  image: string;
  imageAlt: string;
  gradientBg: string;
  solidFallback: string;
  accentColor: string;
  accentSoftBg: string;
  controlBarBg: string;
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
    labelBn: 'রমজান ও রোজা থিম',
    motif: 'crescent_star',
    image: TWILIGHT_ARCH,
    imageAlt: 'Pointed stone arch framing a slender crescent moon and brass lantern at twilight',
    gradientBg:
      'linear-gradient(135deg, rgba(11, 23, 39, 0.92) 0%, rgba(16, 40, 48, 0.78) 54%, rgba(42, 26, 42, 0.80) 100%)',
    solidFallback: '#0E1C2B',
    accentColor: '#EFC97D',
    accentSoftBg: 'rgba(239, 201, 125, 0.16)',
    controlBarBg: 'rgba(9, 17, 29, 0.82)',
    patternOpacity: 0.14,
  },
  eid_celebrations: {
    id: 'eid-fitr',
    labelEn: 'Eid al-Fitr Theme',
    labelBn: 'ঈদুল ফিতর থিম',
    motif: 'crescent_star',
    image: HERO_MOSQUE,
    imageAlt: 'Serene dawn mosque skyline reflected in still water beneath a crescent moon',
    gradientBg:
      'linear-gradient(135deg, rgba(7, 46, 33, 0.90) 0%, rgba(14, 72, 52, 0.72) 55%, rgba(28, 66, 42, 0.78) 100%)',
    solidFallback: '#0A3325',
    accentColor: '#F5D68E',
    accentSoftBg: 'rgba(245, 214, 142, 0.18)',
    controlBarBg: 'rgba(6, 34, 24, 0.80)',
    patternOpacity: 0.14,
  },
  hajj_qurbani: {
    id: 'hajj',
    labelEn: 'Hajj & Qurbani Theme',
    labelBn: 'হজ ও কুরবানি থিম',
    motif: 'octagram',
    image: COURTYARD_ARCHES,
    imageAlt: 'Symmetrical limestone Islamic arches bathed in calm golden morning light',
    gradientBg:
      'linear-gradient(135deg, rgba(34, 26, 17, 0.92) 0%, rgba(62, 46, 29, 0.75) 55%, rgba(82, 58, 33, 0.78) 100%)',
    solidFallback: '#241B12',
    accentColor: '#ECC780',
    accentSoftBg: 'rgba(236, 199, 128, 0.16)',
    controlBarBg: 'rgba(26, 19, 13, 0.82)',
    patternOpacity: 0.1,
  },
  special_nights: {
    id: 'special_night',
    labelEn: 'Sacred Night Theme',
    labelBn: 'বরকতময় রজনী থিম',
    motif: 'arch_moon',
    image: TWILIGHT_ARCH,
    imageAlt: 'Deep twilight sky with a delicate crescent moon seen through a stone archway',
    gradientBg:
      'linear-gradient(135deg, rgba(10, 18, 38, 0.93) 0%, rgba(19, 34, 66, 0.76) 55%, rgba(30, 39, 72, 0.82) 100%)',
    solidFallback: '#0B1428',
    accentColor: '#D6E2FA',
    accentSoftBg: 'rgba(214, 226, 250, 0.16)',
    controlBarBg: 'rgba(8, 14, 30, 0.82)',
    patternOpacity: 0.12,
  },
  sunnah_fasting: {
    id: 'sunnah_fast',
    labelEn: 'Sunnah Fasting Theme',
    labelBn: 'সুন্নাহ রোজা থিম',
    motif: 'arch_moon',
    image: COURTYARD_ARCHES,
    imageAlt: 'Peaceful stone mosque courtyard arches with morning shadows',
    gradientBg:
      'linear-gradient(135deg, rgba(18, 37, 30, 0.91) 0%, rgba(28, 56, 45, 0.75) 55%, rgba(39, 66, 52, 0.78) 100%)',
    solidFallback: '#152A22',
    accentColor: '#DFCCA0',
    accentSoftBg: 'rgba(223, 204, 160, 0.16)',
    controlBarBg: 'rgba(13, 27, 22, 0.80)',
    patternOpacity: 0.09,
  },
  months_new_year: {
    id: 'new_month',
    labelEn: 'Lunar Month Theme',
    labelBn: 'চান্দ্র মাস ও নববর্ষ থিম',
    motif: 'crescent_star',
    image: HERO_MOSQUE,
    imageAlt: 'Quiet pre-dawn mosque silhouettes under a slender new crescent moon',
    gradientBg:
      'linear-gradient(135deg, rgba(14, 29, 35, 0.91) 0%, rgba(23, 49, 57, 0.74) 55%, rgba(32, 62, 67, 0.79) 100%)',
    solidFallback: '#102127',
    accentColor: '#E3C992',
    accentSoftBg: 'rgba(227, 201, 146, 0.16)',
    controlBarBg: 'rgba(11, 24, 28, 0.80)',
    patternOpacity: 0.1,
  },
  historical: {
    id: 'history',
    labelEn: 'Islamic History Theme',
    labelBn: 'ইসলামি ইতিহাস থিম',
    motif: 'octagram',
    image: ALMANAC_ASTROLABE,
    imageAlt: 'Antique brass astrolabe beside a linen-bound astronomical almanac',
    gradientBg:
      'linear-gradient(135deg, rgba(28, 23, 18, 0.93) 0%, rgba(49, 40, 30, 0.77) 55%, rgba(64, 50, 35, 0.80) 100%)',
    solidFallback: '#1E1913',
    accentColor: '#E2C080',
    accentSoftBg: 'rgba(226, 192, 128, 0.16)',
    controlBarBg: 'rgba(21, 17, 13, 0.82)',
    patternOpacity: 0.09,
  },
  cultural: {
    id: 'cultural',
    labelEn: 'Community & Jumu’ah Theme',
    labelBn: 'জুমুআহ ও সাংস্কৃতিক থিম',
    motif: 'octagram',
    image: ALMANAC_ASTROLABE,
    imageAlt: 'Classical scholarly almanac and brass astrolabe in soft morning light',
    gradientBg:
      'linear-gradient(135deg, rgba(14, 34, 27, 0.92) 0%, rgba(23, 53, 42, 0.76) 55%, rgba(33, 66, 53, 0.80) 100%)',
    solidFallback: '#10241D',
    accentColor: '#E6D2A2',
    accentSoftBg: 'rgba(230, 210, 162, 0.16)',
    controlBarBg: 'rgba(10, 26, 20, 0.80)',
    patternOpacity: 0.09,
  },
};

export function getEventTheme(event: ResolvedEvent): EventTheme {
  if (event.templateId === 'eid-al-adha') {
    return {
      ...CATEGORY_THEMES.eid_celebrations,
      id: 'eid-adha',
      labelEn: 'Eid al-Adha & Qurbani Theme',
      labelBn: 'ঈদুল আজহা ও কুরবানি থিম',
      motif: 'octagram',
      image: COURTYARD_ARCHES,
      gradientBg:
        'linear-gradient(135deg, rgba(33, 27, 16, 0.91) 0%, rgba(58, 45, 25, 0.74) 55%, rgba(84, 59, 28, 0.78) 100%)',
      solidFallback: '#231C11',
      accentColor: '#F5CE7F',
      controlBarBg: 'rgba(24, 19, 11, 0.82)',
      patternOpacity: 0.13,
    };
  }
  if (event.templateId === 'ramadan-start' || event.templateId === 'battle-of-badr' || event.templateId === 'conquest-of-makkah') {
    return CATEGORY_THEMES.ramadan_fasting;
  }
  if (event.templateId === 'day-of-ashura' || event.templateId === 'tasua-ashura' || event.templateId === 'ashura-eleventh') {
    return {
      ...CATEGORY_THEMES.sunnah_fasting,
      id: 'ashura',
      labelEn: 'Muharram & Ashura Theme',
      labelBn: 'মুহাররম ও আশুরা থিম',
      motif: 'arch_moon',
      image: TWILIGHT_ARCH,
      gradientBg:
        'linear-gradient(135deg, rgba(16, 22, 27, 0.93) 0%, rgba(28, 36, 44, 0.78) 55%, rgba(42, 36, 34, 0.82) 100%)',
      accentColor: '#DFD2BC',
      controlBarBg: 'rgba(12, 17, 21, 0.82)',
    };
  }
  if (event.templateId === 'recurring-jumuah' || event.templateId === 'jumuatul-wida-note') {
    return {
      ...CATEGORY_THEMES.cultural,
      id: 'jumuah',
      labelEn: 'Blessed Jumu’ah Theme',
      labelBn: 'পবিত্র জুমুআহ থিম',
      motif: 'crescent_star',
      image: HERO_MOSQUE,
      gradientBg:
        'linear-gradient(135deg, rgba(10, 38, 31, 0.90) 0%, rgba(17, 60, 49, 0.72) 55%, rgba(28, 74, 59, 0.78) 100%)',
      accentColor: '#EBD399',
      controlBarBg: 'rgba(8, 28, 23, 0.80)',
    };
  }
  if (event.recurrenceKind === 'ayyam_al_beed') {
    return {
      ...CATEGORY_THEMES.sunnah_fasting,
      id: 'ayyam-al-beed',
      labelEn: 'Ayyam al-Beed Full-Moon Theme',
      labelBn: 'আইয়্যামে বীয (পূর্ণিমা) থিম',
      motif: 'arch_moon',
      image: TWILIGHT_ARCH,
      gradientBg:
        'linear-gradient(135deg, rgba(15, 25, 36, 0.91) 0%, rgba(26, 42, 58, 0.74) 55%, rgba(39, 54, 68, 0.79) 100%)',
      accentColor: '#E2E8F0',
      controlBarBg: 'rgba(11, 19, 28, 0.80)',
    };
  }

  return CATEGORY_THEMES[event.category];
}
