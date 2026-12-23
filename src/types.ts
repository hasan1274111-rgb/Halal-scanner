export type HalalStatus = 'Halal' | 'Mushbooh' | 'Haram' | 'Unknown';

export interface IngredientDetail {
  id: string;
  code?: string;
  name: string;
  status: HalalStatus;
  shortDesc: string;
  description: string;
  uses: string[];
  aliases?: string[];
}

export interface ProductIngredientRef {
  name: string;
  status: HalalStatus;
  ingredientId?: string;
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  status: HalalStatus;
  scansCount: number;
  category: string;
  manufacturedIn: string;
  soldIn: string[];
  lastReviewDate: string;
  image?: string;
  visualTheme?: {
    bg: string;
    accent: string;
    label: string;
    sublabel: string;
  };
  ratingReasons: string[];
  ingredients: ProductIngredientRef[];
  alternativeIds?: string[];
}

export interface UserList {
  id: string;
  name: string;
  description: string;
  productIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ScanRecord {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  barcode: string;
  status: HalalStatus;
  scanType: 'barcode' | 'manual' | 'ingredients';
  scannedAt: string;
}

export interface ProductReport {
  id: string;
  productId: string;
  productName: string;
  reason: string;
  details: string;
  status: 'Pending Review' | 'Reviewed';
  createdAt: string;
}

export interface ProductSuggestion {
  id: string;
  barcode: string;
  productName: string;
  brand: string;
  category: string;
  ingredientsText: string;
  status: 'Submitted' | 'Under Review';
  createdAt: string;
}

export interface City {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timeZone: string;
}

export type CalculationMethodId =
  | 'Automatic'
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi'
  | 'UOIF'
  | 'NorthAmerica'
  | 'UmmAlQura';

export type AsrMethodId = 'Standard' | 'Hanafi';

export interface PrayerAdjustments {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface PrayerSettings {
  notificationsEnabled: boolean;
  prayerAlerts: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  calculationMethod: CalculationMethodId;
  asrMethod: AsrMethodId;
  adjustments: PrayerAdjustments;
}

export interface AllahName {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  headline: string;
  reflection: string;
  quranHadith: string;
}

export type DuaCategoryId =
  | 'sleeping'
  | 'toilet'
  | 'ablution'
  | 'mosque'
  | 'prayer'
  | 'home'
  | 'garment'
  | 'travel'
  | 'food'
  | 'morning'
  | 'evening'
  | 'after_prayer'
  | 'healing';

export interface DuaCategory {
  id: DuaCategoryId;
  name: string;
  group: 'Daily Life' | 'Azkar';
}

export interface DuaItem {
  id: string;
  categoryId: DuaCategoryId;
  title: string;
  subtitle: string;
  arabic: string;
  transliteration: string;
  translation: string;
  context: string;
  reference: string;
  isDuaOfTheDay?: boolean;
}

export interface TasbihPreset {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  defaultTarget: number;
}

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export type MainTab = 'home' | 'tools' | 'lists' | 'me';

export type AppScreen =
  | { type: 'tab'; tab: MainTab }
  | { type: 'search'; initialQuery?: string }
  | { type: 'trending' }
  | { type: 'ecodes' }
  | { type: 'product'; productId: string; initialTab?: 'overview' | 'ingredients' }
  | { type: 'ingredient'; ingredientId: string; fallbackName?: string; fallbackStatus?: HalalStatus }
  | { type: 'scanner'; mode: 'barcode' | 'ingredients' }
  | { type: 'prayer_times' }
  | { type: 'prayer_settings' }
  | { type: 'qibla' }
  | { type: 'tasbih' }
  | { type: 'calendar' }
  | { type: 'allah_names' }
  | { type: 'allah_name_detail'; number: number }
  | { type: 'duas' }
  | { type: 'dua_category'; categoryId: DuaCategoryId }
  | { type: 'dua_detail'; duaId: string }
  | { type: 'saved_duas' }
  | { type: 'favorites' }
  | { type: 'scan_history' }
  | { type: 'suggestions' }
  | { type: 'reports' }
  | { type: 'list_detail'; listId: string }
  | { type: 'language' }
  | { type: 'notifications' };
