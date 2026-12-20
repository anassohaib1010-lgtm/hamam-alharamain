import { useEffect, useState } from 'react';
import { Bell, CalendarDays, MapPin, Moon, Sun, Sunrise, Sunset, CloudSun, Volume2, Square, Navigation, ChevronDown, Loader2, RefreshCw, RotateCcw, ShieldCheck } from 'lucide-react';
import { APP_IMAGES } from '../data/appData';
import type { PrayerDateInfo, PrayerKey, PrayerTimingsMap } from '../types';
import {
  ADHAN_VOICES,
  formatTo12HourArabic,
  playFullAdhan,
  PRAYER_LABELS_AR,
  PRAYER_ORDER,
  stopFullAdhan,
  type NextPrayerInfo,
} from '../utils/prayerUtils';
import { CardCornerBrackets, ResilientImage } from './Ornaments';

interface PrayerViewProps {
  timings: PrayerTimingsMap;
  nextPrayer: NextPrayerInfo;
  dateInfo: PrayerDateInfo;
  cityLabel: string;
  selectedDateLabel: string;
  isCustomDate: boolean;
  isUsingGps: boolean;
  isLoading: boolean;
  adhanEnabled: boolean;
  adhanVoiceId: string;
  keepScreenAwake: boolean;
  methodLabelAr: string;
  asrSchool: 0 | 1;
  lastUpdatedLabel: string;
  onRefresh: () => void;
  onOpenMethodPicker: () => void;
  onToggleAdhan: () => void;
  onToggleWakeLock: () => void;
  onChangeAdhanVoice: (voiceId: string) => void;
  onOpenDatePicker: () => void;
  onResetDate: () => void;
  onOpenCityPicker: () => void;
  onRequestGps: () => void;
  onNotify: (msg: string) => void;
}

const PRAYER_ICONS: Record<PrayerKey, typeof Sunrise> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: CloudSun,
  Maghrib: Sunset,
  Isha: Moon,
};

export function PrayerView({
  timings,
  nextPrayer,
  dateInfo,
  cityLabel,
  selectedDateLabel,
  isCustomDate,
  isUsingGps,
  isLoading,
  adhanEnabled,
  adhanVoiceId,
  keepScreenAwake,
  methodLabelAr,
  asrSchool,
  lastUpdatedLabel,
  onRefresh,
  onOpenMethodPicker,
  onToggleAdhan,
  onToggleWakeLock,
  onChangeAdhanVoice,
  onOpenDatePicker,
  onResetDate,
  onOpenCityPicker,
  onRequestGps,
  onNotify,
}: PrayerViewProps) {
  const [adhanState, setAdhanState] = useState<'idle' | 'loading' | 'playing'>('idle');

  useEffect(() => {
    return () => {
      stopFullAdhan();
    };
  }, []);

  const handleTogglePlayAdhan = (overrideVoiceId?: string) => {
    if (!overrideVoiceId && (adhanState === 'playing' || adhanState === 'loading')) {
      stopFullAdhan();
      setAdhanState('idle');
      return;
    }

    const targetVoice = overrideVoiceId ?? adhanVoiceId;
    const voiceObj = ADHAN_VOICES.find((v) => v.id === targetVoice) ?? ADHAN_VOICES[0];

    playFullAdhan(targetVoice, {
      onLoading: () => {
        setAdhanState('loading');
      },
      onPlaying: () => {
        setAdhanState('playing');
        onNotify(`جاري تشغيل الأذان الكامل بصوت ${voiceObj.labelAr}`);
      },
      onEnded: () => {
        setAdhanState('idle');
      },
      onError: () => {
        setAdhanState('idle');
        onNotify('تعذر تشغيل صوت الأذان الآن، تحقق من الإنترنت');
      },
    });
  };

  return (
    <div className="space-y-4 pb-6 animate-fade-soft">
      {/* Page Title & Location Row */}
      <div className="flex items-end justify-between gap-2 pt-1">
        <div>
          <h1 className="text-[28px] leading-tight font-bold text-[#e5cb89] tracking-tight">
            مواقيت الصلاة
          </h1>
          <p className="text-[12px] text-[#b9c5bd] mt-0.5 tabular-nums">
            {dateInfo.hijriWeekdayAr}، {dateInfo.hijriDay} {dateInfo.hijriMonthAr} {dateInfo.hijriYear}
            <span className="mx-1.5 text-[#cfb066]/60">·</span>
            <span>{dateInfo.gregorianFormatted}</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDatePicker}
            className={`flex items-center gap-1 text-[11.5px] font-semibold transition-colors whitespace-nowrap py-1.5 px-2.5 rounded-lg border active:scale-[0.98] tabular-nums ${
              isCustomDate
                ? 'gold-btn-gradient text-[#062119] border-[#e5cb89]'
                : 'text-[#e5cb89] hover:text-[#f7f3e8] bg-[#0d362a]/90 border-[#cfb066]/35'
            }`}
            aria-label="تغيير التاريخ"
          >
            <CalendarDays className={`w-3.5 h-3.5 ${isCustomDate ? 'text-[#062119]' : 'text-[#cfb066]'}`} />
            <span>{selectedDateLabel}</span>
            <ChevronDown className={`w-3.5 h-3.5 ${isCustomDate ? 'text-[#062119]/80' : 'text-[#cfb066]/80'}`} />
          </button>

          <button
            type="button"
            onClick={onOpenCityPicker}
            className="flex items-center gap-1 text-[12px] font-medium text-[#e5cb89] hover:text-[#f7f3e8] transition-colors whitespace-nowrap py-1.5 px-2.5 rounded-lg bg-[#0d362a]/90 border border-[#cfb066]/35 active:scale-[0.98]"
            aria-label="تغيير المدينة"
          >
            <MapPin className="w-3.5 h-3.5 text-[#cfb066]" />
            <span>{cityLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#cfb066]/80" />
          </button>
        </div>
      </div>

      {/* Featured Makkah Countdown Hero Card */}
      <div className="relative h-[156px] rounded-2xl overflow-hidden border border-[#cfb066]/65 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
        <div className="absolute inset-0">
          <ResilientImage
            src={APP_IMAGES.makkahHero}
            alt="المسجد الحرام في مكة المكرمة وقت الغروب"
            className="scale-[1.03] object-center"
          />
        </div>
        {/* Measured scrim matching mockup right-side dark emerald fade */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(270deg, rgba(6, 28, 21, 0.92) 0%, rgba(11, 34, 29, 0.76) 52%, rgba(28, 20, 38, 0.28) 100%)',
          }}
        />
        <CardCornerBrackets />

        <div className="relative z-10 h-full flex flex-col justify-center items-start px-5 text-right">
          {isCustomDate ? (
            <>
              <div className="text-[13px] font-bold text-[#e5cb89]">
                مواقيت يوم محدد
              </div>
              <div className="text-[22px] leading-tight font-bold text-[#ffffff] mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] tabular-nums">
                {dateInfo.gregorianFormatted}
              </div>
              <div className="text-[12.5px] text-[#e6ece8] mt-0.5 tabular-nums">
                {dateInfo.hijriWeekdayAr}، {dateInfo.hijriDay} {dateInfo.hijriMonthAr} {dateInfo.hijriYear}
              </div>
              <button
                type="button"
                onClick={onResetDate}
                className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg gold-btn-gradient text-[#062119] text-[11.5px] font-bold active:scale-[0.98]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>العودة لتاريخ اليوم</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-[15px] font-bold text-[#f7f3e8] drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                <span>الصلاة القادمة:</span>
                <span className="text-[#e5cb89]">{nextPrayer.labelAr}</span>
              </div>
              <span className="text-[12px] text-[#d6dfd9] mt-1">الوقت المتبقي</span>
              <div
                dir="ltr"
                className="text-[36px] leading-none font-bold text-[#ffffff] tracking-wider tabular-nums mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
              >
                {nextPrayer.countdownFormatted}
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-[11.5px] font-medium text-[#e5cb89] drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                <span>موعد {nextPrayer.labelAr}: {formatTo12HourArabic(nextPrayer.targetTime24)}</span>
                {isUsingGps && (
                  <>
                    <span className="text-[#cfb066]/50">·</span>
                    <span className="inline-flex items-center gap-1 text-[#cfd8d2]">
                      <Navigation className="w-3 h-3 text-[#cfb066]" />
                      تلقائي
                    </span>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Official Source & Auto-Sync Status Strip (Clickable to change method / madhab) */}
      <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-[#b9c5bd]">
        <button
          type="button"
          onClick={onOpenMethodPicker}
          className="flex items-center gap-1 min-w-0 truncate hover:text-[#e5cb89] transition-colors text-right"
          aria-label="تغيير طريقة حساب مواقيت الصلاة والمذهب"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#22b859] shrink-0" />
          <span className="truncate underline decoration-[#cfb066]/40 underline-offset-4">
            {methodLabelAr}
            {asrSchool === 1 ? ' · حنفي' : ''}
            {lastUpdatedLabel ? ` · ${lastUpdatedLabel}` : ''}
          </span>
          <ChevronDown className="w-3 h-3 text-[#cfb066]/80 shrink-0" />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center gap-1 text-[#e5cb89] hover:text-[#f7f3e8] shrink-0 disabled:opacity-50"
          aria-label="تحديث مواقيت الصلاة الآن"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* Prayer Times List Card */}
      <div className="relative rounded-2xl border border-[#cfb066]/40 bg-[#092b21]/90 overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
        <div className="divide-y divide-[#cfb066]/18">
          {PRAYER_ORDER.map((key) => {
            const isNext = !isCustomDate && nextPrayer.key === key;
            const Icon = PRAYER_ICONS[key];
            const formattedTime = formatTo12HourArabic(timings[key]);

            return (
              <div
                key={key}
                className={`flex items-center justify-between px-4 min-h-[54px] transition-colors duration-200 ${
                  isNext
                    ? 'gold-bar-gradient text-[#062119] font-bold shadow-[inset_0_1px_0_rgba(255,244,210,0.4)]'
                    : 'text-[#f2efe5] hover:bg-[#0f3c2e]/70'
                }`}
              >
                {/* Right side (RTL start): Icon + Prayer Name */}
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isNext ? 'bg-[#062119]/15 text-[#062119]' : 'text-[#cfb066]'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={isNext ? 2.2 : 1.7} />
                  </div>
                  <span className={`text-[16px] ${isNext ? 'font-bold text-[#062119]' : 'font-semibold text-[#f2efe5]'}`}>
                    {PRAYER_LABELS_AR[key]}
                  </span>
                </div>

                {/* Left side (RTL end): Time */}
                <div className="flex items-center gap-2">
                  {isNext && (
                    <span className="text-[11px] font-bold text-[#062119]/80 hidden xs:inline">
                      القادمة
                    </span>
                  )}
                  <span
                    className={`text-[15px] tabular-nums tracking-tight transition-opacity ${
                      isLoading ? 'opacity-55' : 'opacity-100'
                    } ${
                      isNext ? 'font-extrabold text-[#062119]' : 'font-semibold text-[#f7f3e8]/95'
                    }`}
                  >
                    {formattedTime}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Adhan Notification Toggle Card with Full Real Adhan Audio & Voice Selector */}
      <div className="rounded-2xl border border-[#cfb066]/35 bg-[#092b21]/90 overflow-hidden">
        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              role="switch"
              aria-checked={adhanEnabled}
              aria-label="تفعيل أذان الصلاة"
              onClick={onToggleAdhan}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5cb89] ${
                adhanEnabled ? 'bg-[#22b859]' : 'bg-[#1c4136] border border-[#cfb066]/30'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                  adhanEnabled ? '-translate-x-6' : '-translate-x-1'
                }`}
              />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[15px] font-semibold text-[#f7f3e8] truncate">
                <Bell className="w-4 h-4 text-[#cfb066] shrink-0" />
                <span>تفعيل أذان الصلاة</span>
              </div>
              <p className="text-[11px] text-[#b9c5bd] truncate">
                {adhanEnabled ? 'أذان كامل تلقائي عند دخول الوقت' : 'التنبيه الصوتي متوقف حالياً'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleTogglePlayAdhan()}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors border whitespace-nowrap ${
              adhanState !== 'idle'
                ? 'bg-[#cfb066] text-[#062119] border-[#e5cb89]'
                : 'bg-[#0d362a] text-[#e5cb89] border-[#cfb066]/35 hover:bg-[#124335]'
            }`}
          >
            {adhanState === 'loading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>تحميل...</span>
              </>
            ) : adhanState === 'playing' ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>إيقاف الأذان</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>سماع الأذان</span>
              </>
            )}
          </button>
        </div>

        {/* Muezzin Selector Row */}
        <div className="px-4 py-2.5 border-t border-[#cfb066]/18 bg-[#07231a]/65 flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#b9c5bd] shrink-0">صوت المؤذن:</span>
          <select
            value={adhanVoiceId}
            onChange={(e) => {
              const nextId = e.target.value;
              onChangeAdhanVoice(nextId);
              if (adhanState === 'playing') {
                handleTogglePlayAdhan(nextId);
              }
            }}
            aria-label="اختيار صوت المؤذن"
            className="flex-1 min-w-0 max-w-[220px] rounded-lg border border-[#cfb066]/30 bg-[#0b3126] px-2.5 py-1.5 text-[12px] font-semibold text-[#e5cb89] focus:outline-none focus:border-[#e5cb89]"
          >
            {ADHAN_VOICES.map((voice) => (
              <option key={voice.id} value={voice.id} className="bg-[#092b21] text-[#f7f3e8]">
                {voice.labelAr}
              </option>
            ))}
          </select>
        </div>

        {/* Keep Screen Awake & Honest Background Adhan Note */}
        <div className="px-4 py-2.5 border-t border-[#cfb066]/18 bg-[#061e16]/75 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] text-[#dfe6e1]">إبقاء الشاشة نشطة لضمان الأذان</span>
            <button
              type="button"
              role="switch"
              aria-checked={keepScreenAwake}
              onClick={onToggleWakeLock}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                keepScreenAwake ? 'bg-[#cfb066]' : 'bg-[#1c4136] border border-[#cfb066]/30'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                  keepScreenAwake ? '-translate-x-4.5' : '-translate-x-1'
                }`}
              />
            </button>
          </div>
          <p className="text-[10.5px] leading-relaxed text-[#a8b8ae]">
            ملاحظة: يعمل الأذان وإشعاراته تلقائياً أثناء فتح التطبيق أو عمله بالخلفية. متصفحات الهواتف (Android وiOS) تمنع مواقع الويب من تشغيل الصوت إذا كان الجهاز مقفلاً أو المتصفح مغلقاً تماماً.
          </p>
        </div>
      </div>

      {/* Quick GPS Location Trigger */}
      <button
        type="button"
        onClick={onRequestGps}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[13px] font-medium text-[#e5cb89] border border-[#cfb066]/25 bg-[#092b21]/55 hover:bg-[#0d362a]/85 transition-colors active:scale-[0.99]"
      >
        <Navigation className="w-4 h-4 text-[#cfb066]" />
        <span>تحديد المواقيت تلقائياً حسب موقعي الحالي</span>
      </button>

      {/* Store-required in-app Privacy Policy link */}
      <div className="text-center pt-1">
        <a
          href="/privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-[#9fb0a6] hover:text-[#e5cb89] underline underline-offset-4 transition-colors"
        >
          سياسة الخصوصية
        </a>
      </div>
    </div>
  );
}
