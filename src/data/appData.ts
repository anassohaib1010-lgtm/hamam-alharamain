import type { AppSettings, CityOption, PrayerTimingsMap, StoreProduct, SurahMeta, TripPackage } from '../types';

export const APP_IMAGES = {
  makkahHero: '/src/assets/images/makkah_twilight_hero_1797742703394.jpg',
  madinahHero: '/src/assets/images/madinah_mosque_twilight_1797742704718.jpg',
  quranOpen: '/src/assets/images/quran_open_stand_1797742706475.jpg',
  tasbih: '/src/assets/images/store_tasbih_beads_1797742706683.jpg',
  prayerRug: '/src/assets/images/store_prayer_rug_1797742704392.jpg',
  oudPerfume: '/src/assets/images/store_oud_perfume_1797742706065.jpg',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  whatsappNumber: '9647838879999',
  officeName: 'حمام الحرمين',
  officeSubtitle: 'لخدمات الحج والعمرة',
  adhanEnabled: true,
  adhanVoiceId: 'alafasy',
  keepScreenAwake: false,
  calculationMethod: 'auto',
  asrSchool: 0,
  cityId: 'baghdad',
  useGps: false,
};

export const IRAQ_AND_HARAM_CITIES: CityOption[] = [
  { id: 'baghdad', nameAr: 'بغداد', nameEn: 'Baghdad', countryEn: 'Iraq', countryAr: 'العراق', lat: 33.3152, lng: 44.3661, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'najaf', nameAr: 'النجف الأشرف', nameEn: 'Najaf', countryEn: 'Iraq', countryAr: 'العراق', lat: 32.0005, lng: 44.3361, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'karbala', nameAr: 'كربلاء المقدسة', nameEn: 'Karbala', countryEn: 'Iraq', countryAr: 'العراق', lat: 32.616, lng: 44.0249, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'basra', nameAr: 'البصرة', nameEn: 'Basra', countryEn: 'Iraq', countryAr: 'العراق', lat: 30.5085, lng: 47.7804, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'mosul', nameAr: 'الموصل', nameEn: 'Mosul', countryEn: 'Iraq', countryAr: 'العراق', lat: 36.335, lng: 43.1189, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'erbil', nameAr: 'أربيل', nameEn: 'Erbil', countryEn: 'Iraq', countryAr: 'العراق', lat: 36.1911, lng: 44.0092, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'kirkuk', nameAr: 'كركوك', nameEn: 'Kirkuk', countryEn: 'Iraq', countryAr: 'العراق', lat: 35.4681, lng: 44.3922, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'sulaymaniyah', nameAr: 'السليمانية', nameEn: 'Sulaymaniyah', countryEn: 'Iraq', countryAr: 'العراق', lat: 35.5558, lng: 45.4351, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'hillah', nameAr: 'الحلة', nameEn: 'Hillah', countryEn: 'Iraq', countryAr: 'العراق', lat: 32.4722, lng: 44.4167, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'nasiriyah', nameAr: 'الناصرية', nameEn: 'Nasiriyah', countryEn: 'Iraq', countryAr: 'العراق', lat: 31.057, lng: 46.2573, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'ramadi', nameAr: 'الرمادي', nameEn: 'Ramadi', countryEn: 'Iraq', countryAr: 'العراق', lat: 33.4258, lng: 43.2992, timezone: 'Asia/Baghdad', officialMethodId: 3 },
  { id: 'makkah', nameAr: 'مكة المكرمة', nameEn: 'Makkah', countryEn: 'Saudi Arabia', countryAr: 'السعودية', lat: 21.4225, lng: 39.8262, timezone: 'Asia/Riyadh', officialMethodId: 4 },
  { id: 'madinah', nameAr: 'المدينة المنورة', nameEn: 'Madinah', countryEn: 'Saudi Arabia', countryAr: 'السعودية', lat: 24.4672, lng: 39.6111, timezone: 'Asia/Riyadh', officialMethodId: 4 },
];

export const FALLBACK_PRAYER_TIMES: PrayerTimingsMap = {
  Fajr: '05:33',
  Dhuhr: '12:00',
  Asr: '14:40',
  Maghrib: '16:58',
  Isha: '18:22',
};

export const TRIPS_DATA: TripPackage[] = [
  {
    id: 'ramadan-umrah-1448',
    title: 'عمرة رمضان - مكة والمدينة',
    shortTitle: 'عمرة رمضان',
    hijriDate: '14 رمضان 1448',
    priceIqd: 1450000,
    image: APP_IMAGES.makkahHero,
    accommodation: 'فندق 5 نجوم قرب الحرم',
    meals: 'ثلاث وجبات يومياً',
    duration: '10 أيام',
    route: 'بغداد ← جدة ← مكة المكرمة ← المدينة المنورة',
    departureCity: 'بغداد / النجف',
    seatsLeft: 7,
    includes: [
      'تأشيرة العمرة والتأمين الصحي الكامل',
      'تذاكر الطيران ذهاباً وإياباً',
      'النقل بباصات حديثة ومكيفة بين الحرمين',
      'مرشد ديني مرافق طوال أيام الرحلة',
      'جولات المزارات في مكة والمدينة',
    ],
  },
  {
    id: 'shaban-umrah-1448',
    title: 'عمرة شعبان - 10 أيام',
    shortTitle: 'عمرة شعبان',
    hijriDate: '20 شعبان 1448',
    priceIqd: 1200000,
    image: APP_IMAGES.madinahHero,
    accommodation: 'فندق 4 نجوم مميز قرب الحرم',
    meals: 'فطور وعشاء يومياً (بوفيه مفتوح)',
    duration: '10 أيام',
    route: 'بغداد ← المدينة المنورة ← مكة المكرمة',
    departureCity: 'بغداد / البصرة',
    seatsLeft: 12,
    includes: [
      'تأشيرة العمرة الرسمية',
      'تذاكر الطيران ذهاباً وإياباً',
      'حقيبة معتمر فاخرة مع مستلزمات السفر',
      'مرشد ديني وخدمة استقبال على مدار الساعة',
    ],
  },
  {
    id: 'rajab-vip-umrah',
    title: 'عمرة رجب المميزة - 7 أيام',
    shortTitle: 'عمرة رجب VIP',
    hijriDate: '10 رجب 1448',
    priceIqd: 1320000,
    image: APP_IMAGES.makkahHero,
    accommodation: 'فندق مطل على ساحة الحرم المكي',
    meals: 'ثلاث وجبات يومياً',
    duration: '7 أيام',
    route: 'أربيل / بغداد ← مكة المكرمة ← المدينة المنورة',
    departureCity: 'أربيل / بغداد',
    seatsLeft: 5,
    includes: [
      'تأشيرة وتأمين طبي شامل',
      'طيران مباشر دون ترانزيت',
      'تنقلات VIP خاصة للعوائل',
      'عبوة ماء زمزم 5 لتر لكل معتمر',
    ],
  },
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'tasbih',
    name: 'مسبحة',
    subtitle: 'خشب عود طبيعي · 99 خرزة',
    description: 'مسبحة فاخرة مصنوعة من حبات العود المصقول مع شرابة فضية منقوشة وملمس مريح للذكر.',
    priceIqd: 15000,
    image: APP_IMAGES.tasbih,
    category: 'هدايا وأذكار',
  },
  {
    id: 'prayer-rug',
    name: 'سجادة صلاة',
    subtitle: 'مخمل زمردي مطرز بالذهب',
    description: 'سجادة صلاة فاخرة مبطنة لراحة الركبتين بنقوش إسلامية ذهبية متقنة ومناسبة للسفر والمنزل.',
    priceIqd: 35000,
    image: APP_IMAGES.prayerRug,
    category: 'مستلزمات الصلاة',
  },
  {
    id: 'madinah-dates',
    name: 'تمر المدينة',
    subtitle: 'عجوة فاخرة · 1 كغم',
    description: 'تمر عجوة المدينة المنورة الفاخر قطاف الموسم، معبأ بعناية في علبة هدايا محكمة الإغلاق.',
    priceIqd: 28000,
    backdropImage: APP_IMAGES.madinahHero,
    illustrationType: 'dates',
    category: 'تمور وهدايا',
  },
  {
    id: 'oud-perfume',
    name: 'عطر عود',
    subtitle: 'دهن عود ملكي · 50 مل',
    description: 'عطر عود شرقي فاخر بعبق دافئ وثبات يدوم طويلاً، خالٍ من الكحول ومناسب للإحرام بعد التحلل والصلاة.',
    priceIqd: 45000,
    image: APP_IMAGES.oudPerfume,
    category: 'عطور وبخور',
  },
  {
    id: 'ihram',
    name: 'إحرام',
    subtitle: 'قطن طبيعي 100% · قطعتان',
    description: 'طقم إحرام رجالي من القطن المصري الطبيعي الناعم سريع الامتصاص ومريح في أجواء مكة.',
    priceIqd: 30000,
    backdropImage: APP_IMAGES.makkahHero,
    illustrationType: 'ihram',
    category: 'ملابس الإحرام',
  },
  {
    id: 'umrah-bag',
    name: 'حقيبة معتمر',
    subtitle: 'مقاومة للماء · جيوب متعددة',
    description: 'حقيبة ظهر عملية وخفيفة للمعتمر مزودة بجيب مخصص للحذاء، المصحف، والمقتنيات الشخصية.',
    priceIqd: 40000,
    backdropImage: APP_IMAGES.makkahHero,
    illustrationType: 'bag',
    category: 'حقائب السفر',
  },
];

// Reliable fallback list for instant first render while fetching full 114 surahs from AlQuran Cloud
export const INITIAL_SURAHS: SurahMeta[] = [
  { number: 1, name: 'سُورَةُ ٱلْفَاتِحَةِ', englishName: 'Al-Faatiha', revelationType: 'Meccan', numberOfAyahs: 7, startPage: 1 },
  { number: 2, name: 'سُورَةُ البَقَرَةِ', englishName: 'Al-Baqara', revelationType: 'Medinan', numberOfAyahs: 286, startPage: 2 },
  { number: 3, name: 'سُورَةُ آلِ عِمۡرَانَ', englishName: 'Aal-i-Imraan', revelationType: 'Medinan', numberOfAyahs: 200, startPage: 50 },
  { number: 4, name: 'سُورَةُ النِّسَاءِ', englishName: 'An-Nisaa', revelationType: 'Medinan', numberOfAyahs: 176, startPage: 77 },
  { number: 5, name: 'سُورَةُ المَائـِدَةِ', englishName: 'Al-Maaida', revelationType: 'Medinan', numberOfAyahs: 120, startPage: 106 },
  { number: 6, name: 'سُورَةُ الأَنۡعَامِ', englishName: "Al-An'aam", revelationType: 'Meccan', numberOfAyahs: 165, startPage: 128 },
  { number: 7, name: 'سُورَةُ الأَعۡرَافِ', englishName: "Al-A'raaf", revelationType: 'Meccan', numberOfAyahs: 206, startPage: 151 },
  { number: 18, name: 'سُورَةُ الكَهۡفِ', englishName: 'Al-Kahf', revelationType: 'Meccan', numberOfAyahs: 110, startPage: 293 },
  { number: 36, name: 'سُورَةُ يسٓ', englishName: 'Yaseen', revelationType: 'Meccan', numberOfAyahs: 83, startPage: 440 },
  { number: 55, name: 'سُورَةُ الرَّحۡمَٰن', englishName: 'Ar-Rahmaan', revelationType: 'Medinan', numberOfAyahs: 78, startPage: 531 },
  { number: 67, name: 'سُورَةُ المُلۡكِ', englishName: 'Al-Mulk', revelationType: 'Meccan', numberOfAyahs: 30, startPage: 562 },
  { number: 112, name: 'سُورَةُ الإِخۡلَاصِ', englishName: 'Al-Ikhlaas', revelationType: 'Meccan', numberOfAyahs: 4, startPage: 604 },
  { number: 113, name: 'سُورَةُ الفَلَقِ', englishName: 'Al-Falaq', revelationType: 'Meccan', numberOfAyahs: 5, startPage: 604 },
  { number: 114, name: 'سُورَةُ النَّاسِ', englishName: 'An-Naas', revelationType: 'Meccan', numberOfAyahs: 6, startPage: 604 },
];

export const SURAH_START_PAGES: Record<number, number> = {
  1: 1, 2: 2, 3: 50, 4: 77, 5: 106, 6: 128, 7: 151, 8: 177, 9: 187, 10: 208,
  11: 221, 12: 235, 13: 249, 14: 255, 15: 262, 16: 267, 17: 282, 18: 293, 19: 305, 20: 312,
  21: 322, 22: 332, 23: 342, 24: 350, 25: 359, 26: 367, 27: 377, 28: 385, 29: 396, 30: 404,
  31: 411, 32: 415, 33: 418, 34: 428, 35: 434, 36: 440, 37: 446, 38: 453, 39: 458, 40: 467,
  41: 477, 42: 483, 43: 489, 44: 496, 45: 499, 46: 502, 47: 507, 48: 511, 49: 515, 50: 518,
  51: 520, 52: 523, 53: 526, 54: 528, 55: 531, 56: 534, 57: 537, 58: 542, 59: 545, 60: 549,
  61: 551, 62: 553, 63: 554, 64: 556, 65: 558, 66: 560, 67: 562, 68: 564, 69: 566, 70: 568,
  71: 570, 72: 572, 73: 574, 74: 575, 75: 577, 76: 578, 77: 580, 78: 582, 79: 583, 80: 585,
  81: 586, 82: 587, 83: 587, 84: 589, 85: 590, 86: 591, 87: 591, 88: 592, 89: 593, 90: 594,
  91: 595, 92: 595, 93: 596, 94: 596, 95: 597, 96: 597, 97: 598, 98: 598, 99: 599, 100: 599,
  101: 600, 102: 600, 103: 601, 104: 601, 105: 601, 106: 602, 107: 602, 108: 602, 109: 603, 110: 603,
  111: 603, 112: 604, 113: 604, 114: 604,
};

export function formatIqd(amount: number): string {
  return `${amount.toLocaleString('en-US')} د.ع`;
}
