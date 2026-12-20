import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Landmark, Plane, ShoppingBag, Wifi } from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  FALLBACK_PRAYER_TIMES,
  IRAQ_AND_HARAM_CITIES,
  STORE_PRODUCTS,
  TRIPS_DATA,
} from './data/appData';
import { AdminDashboard } from './components/AdminDashboard';
import {
  CalculationMethodModal,
  CartDrawerModal,
  CityPickerModal,
  DatePickerModal,
  WhatsappConfirmModal,
} from './components/Modals';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CornerGeometricPattern, KaabaEmblem } from './components/Ornaments';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PrayerView } from './components/PrayerView';
import { QuranView } from './components/QuranView';
import { StoreView } from './components/StoreView';
import { TripDetailsView } from './components/TripDetailsView';
import { TripsView } from './components/TripsView';
import {
  subscribeAppConfig,
  subscribeProducts,
  subscribeTrips,
  type CloudAppConfig,
} from './lib/catalogService';
import { testConnection } from './lib/firebase';
import type {
  AppSettings,
  AppTab,
  CartItem,
  CityOption,
  PrayerDateInfo,
  PrayerTimingsMap,
  QuranBookmark,
  StoreProduct,
  TripPackage,
} from './types';
import {
  computeNextPrayer,
  fetchPrayerTimesByCity,
  fetchPrayerTimesByCoords,
  getCityDateKey,
  getFallbackDateInfo,
  getMethodShortLabel,
  getTodayIsoForCity,
  playFullAdhan,
  registerPrayerServiceWorker,
  requestAdhanNotificationPermission,
  showAdhanNotification,
} from './utils/prayerUtils';

const STORAGE_KEYS = {
  settings: 'hamam_settings_v1',
  bookmark: 'hamam_quran_bookmark_v1',
  cart: 'hamam_store_cart_v1',
  prayerCache: 'hamam_prayer_cache_v1',
};

const DEFAULT_BOOKMARK: QuranBookmark = {
  surahNumber: 2,
  surahName: 'البقرة',
  page: 42,
  ayahNumberInSurah: 1,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as T) };
  } catch {
    return fallback;
  }
}

function readStorageArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function detectAdminRoute(): boolean {
  try {
    const path = window.location.pathname.replace(/\/+$/, '');
    const search = new URLSearchParams(window.location.search);
    const hash = window.location.hash.toLowerCase();
    return path === '/admin' || search.get('admin') === '1' || hash === '#admin' || hash === '#/admin';
  } catch {
    return false;
  }
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => detectAdminRoute());
  const [cloudConfig, setCloudConfig] = useState<CloudAppConfig | null>(null);
  const [cloudTrips, setCloudTrips] = useState<TripPackage[] | null>(null);
  const [cloudProducts, setCloudProducts] = useState<StoreProduct[] | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('tab');
      if (param === 'prayer' || param === 'quran' || param === 'trips' || param === 'store') {
        return param;
      }
    } catch {
      // Ignore
    }
    return 'prayer';
  });
  const [selectedTrip, setSelectedTrip] = useState<TripPackage | null>(null);

  // Persisted settings, Quran bookmark, and Store cart
  const [settings, setSettings] = useState<AppSettings>(() => {
    const loaded = readStorage<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    if (!loaded.whatsappNumber || loaded.whatsappNumber === '9647700000000') {
      return { ...loaded, whatsappNumber: DEFAULT_SETTINGS.whatsappNumber };
    }
    return loaded;
  });
  const [bookmark, setBookmark] = useState<QuranBookmark>(() =>
    readStorage<QuranBookmark>(STORAGE_KEYS.bookmark, DEFAULT_BOOKMARK)
  );
  // Pre-seed cart empty (or restored from localStorage)
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorageArray<CartItem>(STORAGE_KEYS.cart, [
      { productId: 'tasbih', quantity: 1 },
      { productId: 'prayer-rug', quantity: 1 },
      { productId: 'oud-perfume', quantity: 1 },
    ])
  );

  // Prayer state (official method, city timezone, periodic sync)
  const [timings, setTimings] = useState<PrayerTimingsMap>(FALLBACK_PRAYER_TIMES);
  const [dateInfo, setDateInfo] = useState<PrayerDateInfo>(() => getFallbackDateInfo());
  const [cityTimezone, setCityTimezone] = useState<string>('Asia/Baghdad');
  const cityTimezoneRef = useRef<string>('Asia/Baghdad');
  cityTimezoneRef.current = cityTimezone;
  const [methodLabelAr, setMethodLabelAr] = useState<string>('الوقف السني / العراق');
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>('');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const [loadingPrayer, setLoadingPrayer] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const lastTriggeredAdhanRef = useRef<string>('');
  const lastSyncedDateKeyRef = useRef<string>('');
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  // Modals & Toast
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMethodPicker, setShowMethodPicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [whatsappConfirm, setWhatsappConfirm] = useState<{ mode: 'trip' | 'store'; trip?: TripPackage } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Listen for browser back/forward navigation to /admin
  useEffect(() => {
    testConnection();
    const onNav = () => setIsAdminRoute(detectAdminRoute());
    window.addEventListener('popstate', onNav);
    window.addEventListener('hashchange', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('hashchange', onNav);
    };
  }, []);

  // Subscribe live to public Firestore catalog (falls back cleanly to defaults if DB empty/offline)
  useEffect(() => {
    if (isAdminRoute) return undefined;
    const unsubCfg = subscribeAppConfig((cfg) => {
      if (cfg) {
        setCloudConfig(cfg);
      }
    });
    const unsubTrips = subscribeTrips((items) => {
      setCloudTrips(items.length > 0 ? items : null);
    });
    const unsubProducts = subscribeProducts((items) => {
      setCloudProducts(items.length > 0 ? items : null);
    });
    return () => {
      unsubCfg();
      unsubTrips();
      unsubProducts();
    };
  }, [isAdminRoute]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookmark, JSON.stringify(bookmark));
    } catch {
      // Ignore
    }
  }, [bookmark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  const currentCity = useMemo<CityOption>(() => {
    return IRAQ_AND_HARAM_CITIES.find((c) => c.id === settings.cityId) ?? IRAQ_AND_HARAM_CITIES[0];
  }, [settings.cityId]);

  const cityDisplayLabel = settings.useGps && settings.gpsCoords ? settings.gpsCoords.label : currentCity.nameAr;

  // Register Service Worker for background notifications
  useEffect(() => {
    registerPrayerServiceWorker();
    const onSwMsg = (event: MessageEvent) => {
      if (event.data?.type === 'PLAY_ADHAN_FROM_NOTIFICATION') {
        playFullAdhan(settings.adhanVoiceId, { title: 'أذان الصلاة الكامل' });
      }
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMsg);
      return () => navigator.serviceWorker.removeEventListener('message', onSwMsg);
    }
    return undefined;
  }, [settings.adhanVoiceId]);

  // Wake Lock API management to keep screen awake when enabled
  useEffect(() => {
    const manageWakeLock = async () => {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (!settings.keepScreenAwake) {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release().catch(() => {});
          wakeLockRef.current = null;
        }
        return;
      }
      if (nav.wakeLock && !wakeLockRef.current) {
        try {
          wakeLockRef.current = await nav.wakeLock.request('screen');
        } catch {
          // Silently ignore if browser blocks wake lock
        }
      }
    };
    manageWakeLock();
    const onVis = () => {
      if (document.visibilityState === 'visible' && settings.keepScreenAwake) {
        manageWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [settings.keepScreenAwake]);

  const effectiveAsrSchool: 0 | 1 = settings.asrSchool === 1 ? 1 : 0;

  // Fetch official prayer times for the selected city / GPS coordinates & cache per city
  const syncPrayerTimes = useCallback(
    async (showToast = false) => {
      setLoadingPrayer(true);
      const tzHint = settings.useGps ? cityTimezoneRef.current : currentCity.timezone;
      const activeDateIso = selectedDate ?? getTodayIsoForCity(tzHint);
      const gpsTag =
        settings.useGps && settings.gpsCoords
          ? `gps-${settings.gpsCoords.lat.toFixed(2)}-${settings.gpsCoords.lng.toFixed(2)}`
          : currentCity.id;
      const cacheKey = `${gpsTag}-m${settings.calculationMethod}-s${effectiveAsrSchool}-${activeDateIso}`;

      try {
        const result =
          settings.useGps && settings.gpsCoords
            ? await fetchPrayerTimesByCoords(
                settings.gpsCoords.lat,
                settings.gpsCoords.lng,
                settings.calculationMethod,
                selectedDate,
                effectiveAsrSchool
              )
            : await fetchPrayerTimesByCity(
                currentCity,
                settings.calculationMethod,
                selectedDate,
                effectiveAsrSchool
              );

        if (result) {
          setTimings(result.timings);
          setDateInfo(result.dateInfo);
          setCityTimezone(result.timezone);
          setMethodLabelAr(result.methodLabelAr);
          const d = new Date(result.fetchedAt);
          setLastUpdatedLabel(`${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`);
          lastSyncedDateKeyRef.current = getCityDateKey(new Date(), result.timezone);

          try {
            const rawCache = window.localStorage.getItem(STORAGE_KEYS.prayerCache);
            const parsed = rawCache ? (JSON.parse(rawCache) as Record<string, unknown>) : {};
            parsed[cacheKey] = result;
            window.localStorage.setItem(STORAGE_KEYS.prayerCache, JSON.stringify(parsed));
          } catch {
            // Ignore cache errors
          }

          if (showToast) {
            notify(`تم تحديث مواقيت ${cityDisplayLabel} (${result.methodLabelAr})`);
          }
        }
      } catch {
        // Fallback to cached official timings for this city if offline
        try {
          const rawCache = window.localStorage.getItem(STORAGE_KEYS.prayerCache);
          if (rawCache) {
            const parsed = JSON.parse(rawCache) as Record<
              string,
              {
                timings: PrayerTimingsMap;
                dateInfo: PrayerDateInfo;
                timezone: string;
                methodLabelAr: string;
              }
            >;
            const cached = parsed[cacheKey];
            if (cached) {
              setTimings(cached.timings);
              setDateInfo(cached.dateInfo);
              setCityTimezone(cached.timezone);
              setMethodLabelAr(cached.methodLabelAr);
            }
          }
        } catch {
          // Keep current defaults
        }
        if (showToast) notify('تم عرض آخر مواقيت محفوظة — تحقق من الإنترنت');
      } finally {
        setLoadingPrayer(false);
      }
    },
    [
      currentCity,
      selectedDate,
      settings.useGps,
      settings.gpsCoords,
      settings.calculationMethod,
      effectiveAsrSchool,
      cityDisplayLabel,
      notify,
    ]
  );

  // Trigger sync on city/GPS/method/school/date change, manual refresh, every 30 min, and on tab return
  useEffect(() => {
    if (!settings.useGps) {
      setCityTimezone(currentCity.timezone);
    }
    const fallbackMethodId =
      settings.calculationMethod === 'auto' ? currentCity.officialMethodId : settings.calculationMethod;
    setMethodLabelAr(getMethodShortLabel(fallbackMethodId));
    syncPrayerTimes(false);

    const periodicId = window.setInterval(() => {
      syncPrayerTimes(false);
    }, 30 * 60 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPrayerTimes(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(periodicId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentCity, settings.useGps, settings.gpsCoords, selectedDate, settings.calculationMethod, effectiveAsrSchool, refreshNonce, syncPrayerTimes]);

  // Live clock tick every second for timezone-accurate countdown & midnight rollover refresh
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      const dateKey = getCityDateKey(current, cityTimezone);
      if (lastSyncedDateKeyRef.current && dateKey !== lastSyncedDateKeyRef.current) {
        lastSyncedDateKeyRef.current = dateKey;
        setRefreshNonce((n) => n + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [cityTimezone]);

  const nextPrayer = useMemo(
    () => computeNextPrayer(timings, now, cityTimezone),
    [timings, now, cityTimezone]
  );

  // Trigger full real Adhan audio + OS notification once when countdown hits 00:00:00 (only on today's date)
  useEffect(() => {
    if (!settings.adhanEnabled || selectedDate !== null) return;
    if (nextPrayer.diffSeconds === 0) {
      const triggerKey = `${getCityDateKey(now, cityTimezone)}-${nextPrayer.key}`;
      if (lastTriggeredAdhanRef.current !== triggerKey) {
        lastTriggeredAdhanRef.current = triggerKey;
        showAdhanNotification(nextPrayer.labelAr, cityDisplayLabel);
        playFullAdhan(settings.adhanVoiceId, {
          title: `أذان صلاة ${nextPrayer.labelAr} — ${cityDisplayLabel}`,
          onPlaying: () => notify(`حان الآن موعد أذان ${nextPrayer.labelAr}`),
          onError: () => notify(`حان الآن موعد أذان ${nextPrayer.labelAr}`),
        });
      }
    }
  }, [
    nextPrayer.diffSeconds,
    nextPrayer.key,
    nextPrayer.labelAr,
    now,
    cityTimezone,
    cityDisplayLabel,
    settings.adhanEnabled,
    settings.adhanVoiceId,
    selectedDate,
    notify,
  ]);

  const handleRequestGps = () => {
    if (!navigator.geolocation) {
      notify('المتصفح لا يدعم تحديد الموقع التلقائي');
      return;
    }
    notify('جاري تحديد موقعك الجغرافي...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSettings((prev) => ({
          ...prev,
          useGps: true,
          gpsCoords: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            label: 'موقعي الحالي',
          },
        }));
        notify('تم تحديث المواقيت حسب موقعك الحالي');
      },
      () => {
        notify('تعذر الوصول للموقع، يمكنك اختيار المدينة يدوياً');
      },
      { timeout: 7000 }
    );
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (!existing && delta > 0) {
        return [...prev, { productId, quantity: delta }];
      }
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
    });
  };

  const clockLabel = `${now.getHours() % 12 || 12}:${String(now.getMinutes()).padStart(2, '0')}`;
  const cartTotalCount = cart.reduce((s, i) => s + i.quantity, 0);

  const navItems: Array<{ id: AppTab; label: string; icon: typeof Landmark }> = [
    { id: 'prayer', label: 'الصلاة', icon: Landmark },
    { id: 'quran', label: 'القرآن', icon: BookOpen },
    { id: 'trips', label: 'الرحلات', icon: Plane },
    { id: 'store', label: 'المتجر', icon: ShoppingBag },
  ];

  const effectiveOfficeName = cloudConfig?.officeName || settings.officeName;
  const effectiveOfficeSubtitle = cloudConfig?.officeSubtitle || settings.officeSubtitle;
  const effectiveWhatsapp = cloudConfig?.whatsappNumber || settings.whatsappNumber;
  const effectiveTrips = cloudTrips ?? TRIPS_DATA;
  const effectiveProducts = cloudProducts ?? STORE_PRODUCTS;
  const effectiveSettings = useMemo<AppSettings>(
    () => ({
      ...settings,
      officeName: effectiveOfficeName,
      officeSubtitle: effectiveOfficeSubtitle,
      whatsappNumber: effectiveWhatsapp,
    }),
    [settings, effectiveOfficeName, effectiveOfficeSubtitle, effectiveWhatsapp]
  );

  const showMainHeader = !(activeTab === 'trips' && selectedTrip);

  if (isAdminRoute) {
    return (
      <AdminDashboard
        onExitAdmin={() => {
          try {
            window.history.pushState({}, '', '/');
          } catch {
            // Ignore
          }
          setIsAdminRoute(false);
        }}
      />
    );
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full desktop-canvas flex items-center justify-center sm:py-5 sm:px-4"
    >
      {/* Centered Fixed Smartphone Frame on Desktop / Full-Bleed on Real Mobile */}
      <div className="relative w-full sm:w-[400px] h-[100dvh] sm:h-[836px] sm:max-h-[94vh] sm:rounded-[48px] sm:p-[10px] sm:bg-gradient-to-b sm:from-[#323e3a] sm:via-[#121917] sm:to-[#242e2a] sm:shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_0_1px_rgba(207,176,102,0.18)] flex flex-col">
        {/* Inner Screen Viewport */}
        <div className="relative flex-1 flex flex-col haram-bg sm:rounded-[38px] overflow-hidden border-0 sm:border sm:border-[#cfb066]/20 [transform:translateZ(0)]">
          {/* Geometric Corner Gold Filigree Ornaments */}
          <div className="pointer-events-none absolute top-0 left-0 w-36 h-36 opacity-80 z-0">
            <CornerGeometricPattern position="top-left" />
          </div>
          <div className="pointer-events-none absolute bottom-0 right-0 w-32 h-32 opacity-70 z-0">
            <CornerGeometricPattern position="bottom-right" />
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 w-28 h-28 opacity-55 z-0">
            <CornerGeometricPattern position="bottom-left" />
          </div>

          {/* Subtle iOS-style Status Bar inside Desktop Frame */}
          <div
            dir="ltr"
            className="hidden sm:flex items-center justify-between px-7 pt-2.5 pb-1 text-[12px] font-semibold text-[#f7f3e8]/90 z-20 shrink-0 select-none"
          >
            <span className="tabular-nums">{clockLabel}</span>
            <div className="w-20 h-4 rounded-full bg-black/55 border border-white/5" aria-hidden="true" />
            <div className="flex items-center gap-1.5 text-[#f7f3e8]/90">
              <Wifi className="w-3.5 h-3.5" />
              <div className="w-5 h-2.5 rounded-[3px] border border-[#f7f3e8]/75 p-[1.5px] flex items-center">
                <div className="w-full h-full bg-[#e5cb89] rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* Persistent Brand Header (Hidden inside Trip Details screen to match mockup) */}
          {showMainHeader && (
            <header className="relative z-20 px-4 pt-[max(12px,env(safe-area-inset-top))] sm:pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <KaabaEmblem className="w-11 h-11 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[16px] leading-tight font-bold text-[#f7f3e8] truncate">
                    {effectiveOfficeName}
                  </div>
                  <div className="text-[10.5px] leading-tight text-[#b9c5bd] truncate">
                    {effectiveOfficeSubtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <PWAInstallButton compact />
              </div>
            </header>
          )}

          {cloudConfig?.announcementActive && cloudConfig.announcement.trim() && (
            <div className="relative z-20 mx-4 mb-1 rounded-xl border border-[#e5cb89]/45 gold-bar-gradient px-3 py-1.5 text-center text-[11.5px] font-bold text-[#062119] shadow-sm">
              {cloudConfig.announcement}
            </div>
          )}

          <OfflineIndicator />

          {/* Main Scrollable Screen Body */}
          <main className="relative z-10 flex-1 overflow-y-auto phone-scroll px-4 pt-1">
            {activeTab === 'prayer' && (
              <PrayerView
                timings={timings}
                nextPrayer={nextPrayer}
                dateInfo={dateInfo}
                cityLabel={cityDisplayLabel}
                selectedDateLabel={
                  selectedDate
                    ? selectedDate.replace(/-/g, '/')
                    : 'اليوم'
                }
                isCustomDate={selectedDate !== null}
                isUsingGps={settings.useGps}
                isLoading={loadingPrayer}
                adhanEnabled={settings.adhanEnabled}
                adhanVoiceId={settings.adhanVoiceId}
                keepScreenAwake={settings.keepScreenAwake}
                methodLabelAr={methodLabelAr}
                asrSchool={effectiveAsrSchool}
                lastUpdatedLabel={lastUpdatedLabel}
                onRefresh={() => syncPrayerTimes(true)}
                onOpenMethodPicker={() => setShowMethodPicker(true)}
                onToggleAdhan={async () => {
                  const next = !settings.adhanEnabled;
                  setSettings((prev) => ({ ...prev, adhanEnabled: next }));
                  if (next) {
                    const perm = await requestAdhanNotificationPermission();
                    notify(
                      perm === 'granted'
                        ? 'تم تفعيل الأذان الكامل وإشعارات الخلفية'
                        : 'تم تفعيل أذان الصلاة الكامل'
                    );
                  } else {
                    notify('تم إيقاف تنبيه أذان الصلاة');
                  }
                }}
                onToggleWakeLock={() => {
                  const next = !settings.keepScreenAwake;
                  setSettings((prev) => ({ ...prev, keepScreenAwake: next }));
                  notify(next ? 'سيبقى الجهاز نشطاً لضمان سماع الأذان' : 'تم إلغاء تثبيت الشاشة');
                }}
                onChangeAdhanVoice={(voiceId) => {
                  setSettings((prev) => ({ ...prev, adhanVoiceId: voiceId }));
                }}
                onOpenDatePicker={() => setShowDatePicker(true)}
                onResetDate={() => {
                  setSelectedDate(null);
                  notify('تمت العودة إلى مواقيت اليوم');
                }}
                onOpenCityPicker={() => setShowCityPicker(true)}
                onRequestGps={handleRequestGps}
                onNotify={notify}
              />
            )}

            {activeTab === 'quran' && (
              <QuranView
                bookmark={bookmark}
                onSaveBookmark={(bm) => setBookmark(bm)}
                onNotify={notify}
              />
            )}

            {activeTab === 'trips' && !selectedTrip && (
              <TripsView
                trips={effectiveTrips}
                officeName={effectiveOfficeName}
                onSelectTrip={(trip) => setSelectedTrip(trip)}
              />
            )}

            {activeTab === 'trips' && selectedTrip && (
              <TripDetailsView
                trip={selectedTrip}
                onBack={() => setSelectedTrip(null)}
                onBookWhatsapp={(trip) => setWhatsappConfirm({ mode: 'trip', trip })}
              />
            )}

            {activeTab === 'store' && (
              <StoreView
                products={effectiveProducts}
                cart={cart}
                whatsappNumber={effectiveWhatsapp}
                officeName={effectiveOfficeName}
                onUpdateQty={handleUpdateCartQty}
                onOpenCart={() => setShowCartDrawer(true)}
                onNotify={notify}
              />
            )}
          </main>

          {/* Bottom 4-Tab RTL Navigation Bar (Hidden inside Trip Details to match Screen 4 mockup) */}
          {showMainHeader && (
            <nav
              aria-label="التنقل الرئيسي"
              className="relative z-30 shrink-0 min-h-[66px] pb-[env(safe-area-inset-bottom)] sm:pb-0 border-t border-[#cfb066]/30 bg-[#051c15]/95 backdrop-blur-md grid grid-cols-4 items-center px-2"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id !== 'trips') setSelectedTrip(null);
                    }}
                    className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors ${
                      isActive ? 'text-[#e5cb89]' : 'text-[#9fb0a6] hover:text-[#e5cb89]/80'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <div className="relative">
                      <Icon className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.2 : 1.7} />
                      {item.id === 'store' && cartTotalCount > 0 && (
                        <span className="absolute -top-1.5 -left-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#cfb066] text-[#062119] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                          {cartTotalCount}
                        </span>
                      )}
                    </div>
                    <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-1 w-6 h-[2.5px] rounded-full bg-[#e5cb89]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* In-Phone Toast Notification */}
          {toast && (
            <div className="pointer-events-none absolute top-16 inset-x-4 z-[60] flex justify-center animate-fade-soft">
              <div className="rounded-xl border border-[#cfb066]/55 bg-[#082c21]/95 backdrop-blur-md px-4 py-2 text-[12px] font-semibold text-[#f7f3e8] shadow-[0_10px_24px_rgba(0,0,0,0.55)] text-center">
                {toast}
              </div>
            </div>
          )}

          {/* Modals & Bottom Sheets */}
          {showDatePicker && (
            <DatePickerModal
              currentDateIso={selectedDate ?? getTodayIsoForCity(cityTimezone)}
              todayIso={getTodayIsoForCity(cityTimezone)}
              onSelectDate={(iso) => {
                setSelectedDate(iso);
                notify(iso ? `جاري عرض مواقيت يوم ${iso.replace(/-/g, '/')}` : 'تمت العودة إلى مواقيت اليوم');
              }}
              onClose={() => setShowDatePicker(false)}
            />
          )}

          {showMethodPicker && (
            <CalculationMethodModal
              selectedMethod={settings.calculationMethod}
              asrSchool={effectiveAsrSchool}
              defaultCityMethodLabel={getMethodShortLabel(currentCity.officialMethodId)}
              onSelectMethod={(method) => {
                setSettings((prev) => ({ ...prev, calculationMethod: method }));
                notify(
                  method === 'auto'
                    ? 'تم ضبط طريقة الحساب تلقائياً حسب المدينة'
                    : `تم تغيير طريقة الحساب إلى ${getMethodShortLabel(method)}`
                );
              }}
              onSelectAsrSchool={(school) => {
                setSettings((prev) => ({ ...prev, asrSchool: school }));
                notify(school === 1 ? 'تم اختيار المذهب الحنفي لصلاة العصر' : 'تم اختيار المذهب الشافعي / الجمهور لصلاة العصر');
              }}
              onClose={() => setShowMethodPicker(false)}
            />
          )}

          {showCityPicker && (
            <CityPickerModal
              selectedCityId={settings.cityId}
              isUsingGps={settings.useGps}
              onSelectCity={(city) => {
                setSettings((prev) => ({ ...prev, cityId: city.id, useGps: false }));
                notify(`تم تغيير المدينة إلى ${city.nameAr}`);
              }}
              onUseGps={handleRequestGps}
              onClose={() => setShowCityPicker(false)}
            />
          )}

          {showCartDrawer && (
            <CartDrawerModal
              cart={cart}
              products={effectiveProducts}
              whatsappNumber={effectiveWhatsapp}
              officeName={effectiveOfficeName}
              onUpdateQty={handleUpdateCartQty}
              onClearCart={() => {
                setCart([]);
                notify('تم إفراغ السلة');
              }}
              onClose={() => setShowCartDrawer(false)}
            />
          )}

          {whatsappConfirm && (
            <WhatsappConfirmModal
              mode={whatsappConfirm.mode}
              trip={whatsappConfirm.trip}
              cart={cart}
              products={effectiveProducts}
              settings={effectiveSettings}
              onClose={() => setWhatsappConfirm(null)}
              onNotify={notify}
            />
          )}
        </div>
      </div>
    </div>
  );
}
