export type AppTab = 'prayer' | 'quran' | 'trips' | 'store';

export type PrayerKey = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerTimingsMap {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerDateInfo {
  hijriDay: string;
  hijriMonthAr: string;
  hijriYear: string;
  hijriWeekdayAr: string;
  gregorianFormatted: string;
}

export interface CityOption {
  id: string;
  nameAr: string;
  nameEn: string;
  countryEn: string;
  countryAr: string;
  lat: number;
  lng: number;
  timezone: string;
  officialMethodId: number;
}

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
  startPage?: number;
}

export interface AyahItem {
  number: number; // global ayah number
  numberInSurah: number;
  text: string;
  audio: string;
  page: number;
  juz: number;
}

export interface QuranBookmark {
  surahNumber: number;
  surahName: string;
  page: number;
  ayahNumberInSurah: number;
}

export interface TripPackage {
  id: string;
  title: string;
  shortTitle: string;
  hijriDate: string;
  priceIqd: number;
  image: string;
  accommodation: string;
  meals: string;
  duration: string;
  route: string;
  includes: string[];
  departureCity: string;
  seatsLeft: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  priceIqd: number;
  image?: string;
  backdropImage?: string;
  illustrationType?: 'dates' | 'ihram' | 'bag';
  category: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface AppSettings {
  whatsappNumber: string;
  officeName: string;
  officeSubtitle: string;
  adhanEnabled: boolean;
  adhanVoiceId: string;
  keepScreenAwake: boolean;
  calculationMethod: 'auto' | number;
  asrSchool?: 0 | 1;
  cityId: string;
  useGps: boolean;
  gpsCoords?: { lat: number; lng: number; label: string };
}
