import type { CityOption, PrayerDateInfo, PrayerKey, PrayerTimingsMap } from '../types';

export const PRAYER_ORDER: PrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const PRAYER_LABELS_AR: Record<PrayerKey, string> = {
  Fajr: 'الفجر',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export interface CalculationMethodOption {
  id: number;
  labelAr: string;
  shortLabelAr: string;
}

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { id: 3, labelAr: 'الوقف السني / رابطة العالم الإسلامي (المعتمد للعراق)', shortLabelAr: 'الوقف السني / العراق' },
  { id: 4, labelAr: 'جامعة أم القرى (مكة المكرمة الرسمي)', shortLabelAr: 'أم القرى (مكة)' },
  { id: 0, labelAr: 'المذهب الجعفري (ليفا — قم)', shortLabelAr: 'الجعفري' },
  { id: 5, labelAr: 'الهيئة المصرية العامة للمساحة', shortLabelAr: 'المصرية للمساحة' },
  { id: 23, labelAr: 'وزارة الأوقاف الأردنية', shortLabelAr: 'الأوقاف الأردنية' },
  { id: 9, labelAr: 'دولة الكويت', shortLabelAr: 'الكويت' },
  { id: 1, labelAr: 'جامعة العلوم الإسلامية (كراتشي)', shortLabelAr: 'كراتشي' },
];

export function getMethodShortLabel(methodId: number): string {
  return CALCULATION_METHODS.find((m) => m.id === methodId)?.shortLabelAr ?? 'الحساب الرسمي';
}

const ARABIC_MONTHS: Record<number, string> = {
  1: 'يناير',
  2: 'فبراير',
  3: 'مارس',
  4: 'أبريل',
  5: 'مايو',
  6: 'يونيو',
  7: 'يوليو',
  8: 'أغسطس',
  9: 'سبتمبر',
  10: 'أكتوبر',
  11: 'نوفمبر',
  12: 'ديسمبر',
};

function cleanTimeStr(raw: string): string {
  return raw.split(' ')[0].trim();
}

export function formatTo12HourArabic(time24: string): string {
  const cleaned = cleanTimeStr(time24);
  const [hStr, mStr] = cleaned.split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return cleaned;
  const suffix = h >= 12 ? 'م' : 'ص';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function getCityClockSeconds(now: Date, timeZone?: string): { secondsOfDay: number; dateKey: string } {
  if (!timeZone) {
    return {
      secondsOfDay: now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds(),
      dateKey: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`,
    };
  }

  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const get = (t: string) => Number.parseInt(parts.find((p) => p.type === t)?.value ?? '0', 10);
    const h = get('hour') % 24;
    const m = get('minute');
    const s = get('second');
    const y = get('year');
    const mo = get('month');
    const d = get('day');
    return {
      secondsOfDay: h * 3600 + m * 60 + s,
      dateKey: `${y}-${mo}-${d}`,
    };
  } catch {
    return {
      secondsOfDay: now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds(),
      dateKey: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`,
    };
  }
}

export function getCityDateKey(now: Date, timeZone?: string): string {
  return getCityClockSeconds(now, timeZone).dateKey;
}

function time24ToSeconds(time24: string): number {
  const cleaned = cleanTimeStr(time24);
  const [hStr, mStr] = cleaned.split(':');
  const h = Number.parseInt(hStr, 10) || 0;
  const m = Number.parseInt(mStr, 10) || 0;
  return h * 3600 + m * 60;
}

export interface NextPrayerInfo {
  key: PrayerKey;
  labelAr: string;
  targetTime24: string;
  countdownFormatted: string;
  diffSeconds: number;
}

export function computeNextPrayer(timings: PrayerTimingsMap, now: Date, timeZone?: string): NextPrayerInfo {
  const { secondsOfDay } = getCityClockSeconds(now, timeZone);

  for (const key of PRAYER_ORDER) {
    const prayerSec = time24ToSeconds(timings[key]);
    const diffSeconds = prayerSec - secondsOfDay;
    if (diffSeconds > 0) {
      return {
        key,
        labelAr: PRAYER_LABELS_AR[key],
        targetTime24: timings[key],
        diffSeconds,
        countdownFormatted: formatSecondsHMS(diffSeconds),
      };
    }
  }

  // All prayers today passed -> next is tomorrow's Fajr
  const tomorrowFajrSec = time24ToSeconds(timings.Fajr) + 86400;
  const diffSeconds = Math.max(0, tomorrowFajrSec - secondsOfDay);
  return {
    key: 'Fajr',
    labelAr: PRAYER_LABELS_AR.Fajr,
    targetTime24: timings.Fajr,
    diffSeconds,
    countdownFormatted: formatSecondsHMS(diffSeconds),
  };
}

export function formatSecondsHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getFallbackDateInfo(): PrayerDateInfo {
  const now = new Date();
  let hijriDay = '14';
  let hijriMonthAr = 'رمضان';
  let hijriYear = '1448';
  let hijriWeekdayAr = 'السبت';

  try {
    const hijriFmt = new Intl.DateTimeFormat('ar-IQ-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).formatToParts(now);

    hijriDay = hijriFmt.find((p) => p.type === 'day')?.value ?? hijriDay;
    hijriMonthAr = hijriFmt.find((p) => p.type === 'month')?.value ?? hijriMonthAr;
    hijriYear = hijriFmt.find((p) => p.type === 'year')?.value ?? hijriYear;
    hijriWeekdayAr = hijriFmt.find((p) => p.type === 'weekday')?.value ?? hijriWeekdayAr;
  } catch {
    // Keep graceful defaults
  }

  return {
    hijriDay,
    hijriMonthAr,
    hijriYear,
    hijriWeekdayAr,
    gregorianFormatted: `${now.getDate()} ${ARABIC_MONTHS[now.getMonth() + 1] ?? ''} ${now.getFullYear()}`,
  };
}

export interface PrayerFetchResult {
  timings: PrayerTimingsMap;
  dateInfo: PrayerDateInfo;
  timezone: string;
  methodId: number;
  methodLabelAr: string;
  fetchedAt: number;
}

interface AlAdhanResponse {
  code: number;
  data?: {
    timings: Record<string, string>;
    meta?: {
      timezone?: string;
      method?: { id?: number; name?: string };
    };
    date?: {
      hijri?: {
        day?: string;
        year?: string;
        month?: { ar?: string };
        weekday?: { ar?: string };
      };
      gregorian?: {
        day?: string;
        month?: { number?: number };
        year?: string;
      };
    };
  };
}

function parseAlAdhanPayload(
  payload: AlAdhanResponse,
  fallbackTimezone: string,
  fallbackMethodId: number
): PrayerFetchResult | null {
  const t = payload?.data?.timings;
  if (!t || !t.Fajr || !t.Dhuhr || !t.Asr || !t.Maghrib || !t.Isha) return null;

  const hijri = payload.data?.date?.hijri;
  const greg = payload.data?.date?.gregorian;
  const fallbackDate = getFallbackDateInfo();
  const methodId = payload.data?.meta?.method?.id ?? fallbackMethodId;

  const dateInfo: PrayerDateInfo = {
    hijriDay: hijri?.day ?? fallbackDate.hijriDay,
    hijriMonthAr: hijri?.month?.ar ?? fallbackDate.hijriMonthAr,
    hijriYear: hijri?.year ?? fallbackDate.hijriYear,
    hijriWeekdayAr: hijri?.weekday?.ar ?? fallbackDate.hijriWeekdayAr,
    gregorianFormatted:
      greg?.day && greg?.month?.number && greg?.year
        ? `${Number.parseInt(greg.day, 10)} ${ARABIC_MONTHS[greg.month.number] ?? ''} ${greg.year}`
        : fallbackDate.gregorianFormatted,
  };

  return {
    timings: {
      Fajr: cleanTimeStr(t.Fajr),
      Dhuhr: cleanTimeStr(t.Dhuhr),
      Asr: cleanTimeStr(t.Asr),
      Maghrib: cleanTimeStr(t.Maghrib),
      Isha: cleanTimeStr(t.Isha),
    },
    dateInfo,
    timezone: payload.data?.meta?.timezone ?? fallbackTimezone,
    methodId,
    methodLabelAr: getMethodShortLabel(methodId),
    fetchedAt: Date.now(),
  };
}

export function getTodayIsoForCity(timeZone?: string): string {
  const now = new Date();
  if (!timeZone) {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback
  }
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatIsoToAlAdhanDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-');
  if (y && m && d) return `${d.padStart(2, '0')}-${m.padStart(2, '0')}-${y}`;
  return '';
}

function resolveGpsDefaultMethod(lat: number, lng: number): number {
  // Saudi Arabia rough bounding box -> Umm Al-Qura (4); Iraq & default -> MWL / Iraqi Sunni standard (3)
  if (lat >= 16 && lat <= 28.5 && lng >= 34 && lng <= 55.5) return 4;
  return 3;
}

export async function fetchPrayerTimesByCity(
  city: CityOption,
  calculationMethod: 'auto' | number = 'auto',
  dateIso?: string | null,
  asrSchool: 0 | 1 = 0
): Promise<PrayerFetchResult | null> {
  const methodId = calculationMethod === 'auto' ? city.officialMethodId : calculationMethod;
  const dateSegment = dateIso ? `/${formatIsoToAlAdhanDate(dateIso)}` : '';
  const url = `https://api.aladhan.com/v1/timings${dateSegment}?latitude=${city.lat}&longitude=${city.lng}&method=${methodId}&school=${asrSchool}&timezonestring=${encodeURIComponent(city.timezone)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Prayer times fetch failed');
  const data = (await res.json()) as AlAdhanResponse;
  return parseAlAdhanPayload(data, city.timezone, methodId);
}

export async function fetchPrayerTimesByCoords(
  lat: number,
  lng: number,
  calculationMethod: 'auto' | number = 'auto',
  dateIso?: string | null,
  asrSchool: 0 | 1 = 0
): Promise<PrayerFetchResult | null> {
  const methodId = calculationMethod === 'auto' ? resolveGpsDefaultMethod(lat, lng) : calculationMethod;
  const dateSegment = dateIso ? `/${formatIsoToAlAdhanDate(dateIso)}` : '';
  const url = `https://api.aladhan.com/v1/timings${dateSegment}?latitude=${lat}&longitude=${lng}&method=${methodId}&school=${asrSchool}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Prayer times GPS fetch failed');
  const data = (await res.json()) as AlAdhanResponse;
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Baghdad';
  return parseAlAdhanPayload(data, localTz, methodId);
}

export interface AdhanVoiceOption {
  id: string;
  labelAr: string;
  url: string;
}

export const ADHAN_VOICES: AdhanVoiceOption[] = [
  {
    id: 'alafasy',
    labelAr: 'مشاري راشد العفاسي',
    url: 'https://cdn.aladhan.com/audio/adhans/a7.mp3',
  },
  {
    id: 'nafees',
    labelAr: 'أحمد النفيس',
    url: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
  },
  {
    id: 'alafasy_dubai',
    labelAr: 'مشاري العفاسي (دبي)',
    url: 'https://cdn.aladhan.com/audio/adhans/a4.mp3',
  },
  {
    id: 'ozcan',
    labelAr: 'حافظ مصطفى أوزجان',
    url: 'https://cdn.aladhan.com/audio/adhans/a2.mp3',
  },
];

let activeAdhanAudio: HTMLAudioElement | null = null;

export function stopFullAdhan(): void {
  if (activeAdhanAudio) {
    activeAdhanAudio.pause();
    activeAdhanAudio.currentTime = 0;
    activeAdhanAudio = null;
  }
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = 'paused';
    } catch {
      // Ignore
    }
  }
}

export function playFullAdhan(
  voiceId: string,
  callbacks?: {
    title?: string;
    onLoading?: () => void;
    onPlaying?: () => void;
    onEnded?: () => void;
    onError?: () => void;
  }
): () => void {
  stopFullAdhan();

  const chosen = ADHAN_VOICES.find((v) => v.id === voiceId) ?? ADHAN_VOICES[0];
  const audio = new Audio(chosen.url);
  audio.preload = 'auto';
  activeAdhanAudio = audio;

  // Set Media Session lock-screen metadata
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: callbacks?.title ?? 'أذان الصلاة الكامل',
        artist: chosen.labelAr,
        album: 'حمام الحرمين',
      });
      navigator.mediaSession.playbackState = 'playing';
      navigator.mediaSession.setActionHandler('pause', () => stopFullAdhan());
      navigator.mediaSession.setActionHandler('stop', () => stopFullAdhan());
    } catch {
      // Ignore on unsupported browsers
    }
  }

  callbacks?.onLoading?.();

  audio.oncanplay = () => {
    if (activeAdhanAudio === audio) callbacks?.onPlaying?.();
  };
  audio.onplaying = () => {
    if (activeAdhanAudio === audio) callbacks?.onPlaying?.();
  };
  audio.onended = () => {
    if (activeAdhanAudio === audio) {
      activeAdhanAudio = null;
      callbacks?.onEnded?.();
    }
  };
  audio.onerror = () => {
    if (activeAdhanAudio === audio) {
      activeAdhanAudio = null;
      callbacks?.onError?.();
    }
  };

  audio.play().catch(() => {
    if (activeAdhanAudio === audio) {
      activeAdhanAudio = null;
      callbacks?.onError?.();
    }
  });

  return () => {
    if (activeAdhanAudio === audio) {
      stopFullAdhan();
    }
  };
}

// Register Service Worker & request Notification permission for background prayer alerts
export async function registerPrayerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    reg.update().catch(() => {});
    return reg;
  } catch {
    return null;
  }
}

export async function requestAdhanNotificationPermission(): Promise<'granted' | 'denied' | 'default' | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    if (Notification.permission === 'granted') return 'granted';
    return await Notification.requestPermission();
  } catch {
    return 'unsupported';
  }
}

export async function showAdhanNotification(prayerLabelAr: string, cityLabelAr: string): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const title = `حان الآن موعد أذان ${prayerLabelAr}`;
  const options: NotificationOptions = {
    body: `حسب التوقيت المحلي الرسمي لمدينة ${cityLabelAr} — حمام الحرمين`,
    tag: `adhan-${prayerLabelAr}`,
    requireInteraction: true,
  };

  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, options);
      return;
    }
  } catch {
    // Fallback to window Notification
  }

  try {
    new Notification(title, options);
  } catch {
    // Ignore
  }
}
