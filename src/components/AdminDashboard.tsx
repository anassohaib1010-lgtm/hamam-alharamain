import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Loader2,
  LogOut,
  Megaphone,
  Pencil,
  Plane,
  Plus,
  Save,
  Settings2,
  ShieldAlert,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { APP_IMAGES, formatIqd } from '../data/appData';
import {
  DEFAULT_CLOUD_CONFIG,
  deleteProduct,
  deleteTrip,
  saveAppConfig,
  saveProduct,
  saveTrip,
  seedInitialCatalog,
  subscribeAppConfig,
  subscribeProducts,
  subscribeTrips,
  type CloudAppConfig,
  type CloudProduct,
  type CloudTrip,
} from '../lib/catalogService';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  signInWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import { KaabaEmblem, ResilientImage, StoreProductIllustration } from './Ornaments';

type AdminTab = 'general' | 'trips' | 'store';

const IMAGE_PRESETS = [
  { label: 'الحرم المكي', url: APP_IMAGES.makkahHero },
  { label: 'المسجد النبوي', url: APP_IMAGES.madinahHero },
  { label: 'المصحف الشريف', url: APP_IMAGES.quranOpen },
  { label: 'مسبحة عود', url: APP_IMAGES.tasbih },
  { label: 'سجادة صلاة', url: APP_IMAGES.prayerRug },
  { label: 'عطر عود', url: APP_IMAGES.oudPerfume },
];

export function AdminDashboard({ onExitAdmin }: { onExitAdmin: () => void }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);

  // Cloud state
  const [configExists, setConfigExists] = useState(false);
  const [configForm, setConfigForm] = useState<CloudAppConfig>(DEFAULT_CLOUD_CONFIG);
  const [savingConfig, setSavingConfig] = useState(false);

  const [trips, setTrips] = useState<CloudTrip[]>([]);
  const [products, setProducts] = useState<CloudProduct[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [seeding, setSeeding] = useState(false);

  // Editor modals
  const [editingTrip, setEditingTrip] = useState<{ data: CloudTrip; isNew: boolean } | null>(null);
  const [savingTrip, setSavingTrip] = useState(false);
  const [confirmDeleteTripId, setConfirmDeleteTripId] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<{ data: CloudProduct; isNew: boolean } | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);

  const showToast = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast(null), 3200);
  };

  // Auth listener & admin verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (current) => {
      setUser(current);
      setAuthError(null);
      if (!current) {
        setIsAuthorized(false);
        setAuthReady(true);
        return;
      }

      setCheckingRole(true);
      try {
        const emailLower = (current.email ?? '').toLowerCase();
        if (current.emailVerified && emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
          setIsAuthorized(true);
        } else if (current.emailVerified) {
          const snap = await getDoc(doc(db, 'admins', current.uid));
          setIsAuthorized(snap.exists());
        } else {
          setIsAuthorized(false);
        }
      } catch {
        setIsAuthorized(false);
      } finally {
        setCheckingRole(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Live Firestore subscriptions when authorized
  useEffect(() => {
    if (!authReady || !isAuthorized) return;
    setLoadingData(true);
    let resolvedCount = 0;
    const markResolved = () => {
      resolvedCount += 1;
      if (resolvedCount >= 3) setLoadingData(false);
    };

    const unsubCfg = subscribeAppConfig(
      (cfg) => {
        if (cfg) {
          setConfigExists(true);
          setConfigForm(cfg);
        } else {
          setConfigExists(false);
        }
        markResolved();
      },
      () => markResolved()
    );

    const unsubTrips = subscribeTrips(
      (items) => {
        setTrips(items);
        markResolved();
      },
      () => markResolved()
    );

    const unsubProducts = subscribeProducts(
      (items) => {
        setProducts(items);
        markResolved();
      },
      () => markResolved()
    );

    return () => {
      unsubCfg();
      unsubTrips();
      unsubProducts();
    };
  }, [authReady, isAuthorized]);

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('تعذر تسجيل الدخول بحساب Google. حاول مرة أخرى.');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await saveAppConfig(configForm, configExists);
      setConfigExists(true);
      showToast('تم حفظ الإعدادات وتحديث التطبيق للجميع فوراً');
    } catch {
      showToast('حدث خطأ أثناء حفظ الإعدادات', 'err');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialCatalog();
      showToast('تم رفع البيانات الافتراضية إلى قاعدة البيانات بنجاح');
    } catch {
      showToast('تعذر رفع البيانات الافتراضية', 'err');
    } finally {
      setSeeding(false);
    }
  };

  const openNewTrip = () => {
    setEditingTrip({
      isNew: true,
      data: {
        id: `trip-${Date.now()}`,
        title: '',
        shortTitle: '',
        hijriDate: '15 رمضان 1448',
        priceIqd: 1200000,
        image: APP_IMAGES.makkahHero,
        accommodation: 'فندق 5 نجوم قرب الحرم',
        meals: 'ثلاث وجبات يومياً',
        duration: '10 أيام',
        route: 'بغداد ← مكة المكرمة ← المدينة المنورة',
        departureCity: 'بغداد',
        seatsLeft: 10,
        includes: ['تأشيرة العمرة والتأمين الصحي', 'تذاكر الطيران ذهاباً وإياباً'],
        sortOrder: trips.length,
      },
    });
  };

  const handleSaveTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrip) return;
    if (!editingTrip.data.title.trim()) {
      showToast('يرجى إدخال عنوان الرحلة', 'err');
      return;
    }
    setSavingTrip(true);
    try {
      await saveTrip(editingTrip.data, editingTrip.isNew);
      showToast(editingTrip.isNew ? 'تمت إضافة الرحلة الجديدة' : 'تم تحديث بيانات الرحلة');
      setEditingTrip(null);
    } catch {
      showToast('تعذر حفظ الرحلة — تحقق من البيانات المدخلة', 'err');
    } finally {
      setSavingTrip(false);
    }
  };

  const handleDeleteTrip = async (id: string) => {
    try {
      await deleteTrip(id);
      setConfirmDeleteTripId(null);
      showToast('تم حذف الرحلة');
    } catch {
      showToast('تعذر حذف الرحلة', 'err');
    }
  };

  const openNewProduct = () => {
    setEditingProduct({
      isNew: true,
      data: {
        id: `prod-${Date.now()}`,
        name: '',
        subtitle: '',
        description: '',
        priceIqd: 25000,
        category: 'هدايا ومستلزمات',
        image: APP_IMAGES.tasbih,
        backdropImage: '',
        illustrationType: undefined,
        sortOrder: products.length,
      },
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.data.name.trim()) {
      showToast('يرجى إدخال اسم المنتج', 'err');
      return;
    }
    setSavingProduct(true);
    try {
      await saveProduct(editingProduct.data, editingProduct.isNew);
      showToast(editingProduct.isNew ? 'تمت إضافة المنتج الجديد' : 'تم تحديث بيانات المنتج');
      setEditingProduct(null);
    } catch {
      showToast('تعذر حفظ المنتج — تحقق من البيانات المدخلة', 'err');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProduct(id);
      setConfirmDeleteProductId(null);
      showToast('تم حذف المنتج');
    } catch {
      showToast('تعذر حذف المنتج', 'err');
    }
  };

  // ---------- LOADING SCREEN ----------
  if (!authReady || checkingRole) {
    return (
      <div dir="rtl" className="min-h-screen desktop-canvas flex flex-col items-center justify-center gap-3 text-[#e5cb89]">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-[14px] font-semibold">جاري التحقق من صلاحية الإدارة...</p>
      </div>
    );
  }

  // ---------- LOGIN SCREEN ----------
  if (!user) {
    return (
      <div dir="rtl" className="min-h-screen desktop-canvas flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] rounded-3xl border border-[#cfb066]/45 bg-[#07261c]/95 p-7 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          <div className="flex justify-center">
            <KaabaEmblem className="w-20 h-20 rounded-2xl" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-[24px] font-bold text-[#e5cb89]">لوحة تحكم حمام الحرمين</h1>
            <p className="text-[13px] text-[#b9c5bd] leading-relaxed">
              منصة خاصة لإدارة الرحلات، الأسعار، منتجات المتجر، الإعلانات، ورقم الواتساب مباشرةً من أي جهاز.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-[12.5px] text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            className="w-full gold-btn-gradient text-[#062119] font-bold text-[14.5px] py-3.5 px-5 rounded-xl flex items-center justify-center gap-2.5 shadow-lg active:scale-[0.99]"
          >
            <span>تسجيل الدخول بحساب Google</span>
          </button>

          <button
            type="button"
            onClick={onExitAdmin}
            className="text-[12.5px] text-[#b9c5bd] hover:text-[#e5cb89] inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>العودة إلى التطبيق الرئيسي</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------- UNAUTHORIZED SCREEN ----------
  if (!isAuthorized) {
    return (
      <div dir="rtl" className="min-h-screen desktop-canvas flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] rounded-3xl border border-red-400/40 bg-[#07261c]/95 p-7 text-center space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto" />
          <h1 className="text-[20px] font-bold text-[#f7f3e8]">هذا الحساب غير مصرح له بالدخول</h1>
          <p className="text-[13px] text-[#b9c5bd] leading-relaxed">
            لقد سجّلت الدخول بحساب <span dir="ltr" className="text-[#e5cb89] font-semibold">{user.email}</span>.
            <br />
            لوحة التحكم مخصصة لحساب مدير التطبيق فقط.
          </p>
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="flex-1 gold-btn-gradient text-[#062119] font-bold text-[13.5px] py-2.5 rounded-xl"
            >
              تبديل الحساب
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-4 py-2.5 rounded-xl border border-[#cfb066]/35 text-[#e5cb89] text-[13px] font-semibold"
            >
              العودة للتطبيق
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- AUTHORIZED ADMIN DASHBOARD ----------
  return (
    <div dir="rtl" className="min-h-screen desktop-canvas text-[#f7f3e8]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#cfb066]/30 bg-[#051d16]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <KaabaEmblem className="w-11 h-11 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-[17px] font-bold text-[#e5cb89] truncate">
                لوحة التحكم — {configForm.officeName}
              </h1>
              <p className="text-[11px] text-[#b9c5bd] truncate" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3 py-2 rounded-xl border border-[#cfb066]/40 bg-[#0d362a] text-[#e5cb89] hover:bg-[#134737] text-[12px] font-bold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">معاينة التطبيق</span>
            </button>
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="px-3 py-2 rounded-xl border border-red-400/35 bg-red-500/10 text-red-200 hover:bg-red-500/20 text-[12px] font-bold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* Toast */}
        {toast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-soft">
            <div
              className={`px-4 py-2.5 rounded-xl border text-[13px] font-bold shadow-2xl flex items-center gap-2 ${
                toast.kind === 'ok'
                  ? 'border-[#22b859]/60 bg-[#0a3123] text-[#e8fff0]'
                  : 'border-red-400/60 bg-[#311111] text-red-100'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.msg}</span>
            </div>
          </div>
        )}

        {/* First-time Seed Prompt when cloud DB is empty */}
        {!loadingData && !configExists && trips.length === 0 && products.length === 0 && (
          <div className="rounded-2xl border border-[#e5cb89]/55 bg-[#0c3528] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="w-6 h-6 text-[#e5cb89] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-[15px] font-bold text-[#e5cb89]">قاعدة البيانات السحابية جاهزة وفارغة</h2>
                <p className="text-[12.5px] text-[#cfd8d2] mt-0.5">
                  اضغط الزر لتحميل الرحلات الافتراضية ومنتجات المتجر وإعدادات حمام الحرمين لتبدأ بتعديلها مباشرةً.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="gold-btn-gradient text-[#062119] font-bold text-[13px] px-4 py-2.5 rounded-xl whitespace-nowrap inline-flex items-center gap-2 disabled:opacity-60"
            >
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>تحميل البيانات الافتراضية</span>
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl border border-[#cfb066]/35 bg-[#08261d]/90">
          {(
            [
              { id: 'general', label: 'الإعدادات والواتساب', icon: Settings2 },
              { id: 'trips', label: `الرحلات (${trips.length})`, icon: Plane },
              { id: 'store', label: `المتجر (${products.length})`, icon: ShoppingBag },
            ] as Array<{ id: AdminTab; label: string; icon: typeof Settings2 }>
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 px-3 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                  active
                    ? 'gold-btn-gradient text-[#062119] shadow-md'
                    : 'text-[#d9e0db] hover:text-[#e5cb89]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Loading indicator */}
        {loadingData ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#b9c5bd]">
            <Loader2 className="w-7 h-7 animate-spin text-[#cfb066]" />
            <span className="text-[13px]">جاري تحميل بيانات التطبيق من السحابة...</span>
          </div>
        ) : (
          <>
            {/* TAB 1: GENERAL SETTINGS */}
            {activeTab === 'general' && (
              <form
                onSubmit={handleSaveConfig}
                className="rounded-2xl border border-[#cfb066]/35 bg-[#092b21]/90 p-5 sm:p-6 space-y-5"
              >
                <div>
                  <h2 className="text-[18px] font-bold text-[#e5cb89]">الإعدادات العامة والواتساب</h2>
                  <p className="text-[12.5px] text-[#b9c5bd] mt-0.5">
                    أي تعديل تحفظه هنا يتغيّر فوراً عند جميع المستخدمين بدون إعادة نشر التطبيق.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[#e5cb89] block">اسم المكتب</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={configForm.officeName}
                      onChange={(e) => setConfigForm((p) => ({ ...p, officeName: e.target.value }))}
                      className="w-full rounded-xl border border-[#cfb066]/35 bg-[#062119] px-3.5 py-2.5 text-[14px] text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[#e5cb89] block">الوصف أسفل الشعار</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={configForm.officeSubtitle}
                      onChange={(e) => setConfigForm((p) => ({ ...p, officeSubtitle: e.target.value }))}
                      className="w-full rounded-xl border border-[#cfb066]/35 bg-[#062119] px-3.5 py-2.5 text-[14px] text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-[#e5cb89] block">
                    رقم الواتساب لاستقبال الحجوزات وطلبات المتجر
                  </label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    maxLength={20}
                    value={configForm.whatsappNumber}
                    onChange={(e) => setConfigForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                    placeholder="9647838879999"
                    className="w-full rounded-xl border border-[#cfb066]/35 bg-[#062119] px-3.5 py-2.5 text-[14px] text-[#f7f3e8] tabular-nums text-left focus:outline-none focus:border-[#e5cb89]"
                  />
                  <p className="text-[11px] text-[#b9c5bd]">
                    اكتب الرقم مع رمز الدولة بدون مسافات (مثال: 9647838879999)
                  </p>
                </div>

                {/* Live Announcement Banner */}
                <div className="rounded-xl border border-[#cfb066]/25 bg-[#062119]/75 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[14px] font-bold text-[#e5cb89]">
                      <Megaphone className="w-4 h-4" />
                      <span>شريط إعلان أعلى التطبيق (اختياري)</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={configForm.announcementActive}
                      onClick={() =>
                        setConfigForm((p) => ({ ...p, announcementActive: !p.announcementActive }))
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        configForm.announcementActive ? 'bg-[#22b859]' : 'bg-[#1c4136]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          configForm.announcementActive ? '-translate-x-6' : '-translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={300}
                    value={configForm.announcement}
                    onChange={(e) => setConfigForm((p) => ({ ...p, announcement: e.target.value }))}
                    placeholder="مثال: خصم خاص لمعتمرين شهر رمضان — سارع بالحجز!"
                    className="w-full rounded-xl border border-[#cfb066]/30 bg-[#092b21] px-3.5 py-2.5 text-[13px] text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingConfig}
                  className="gold-btn-gradient text-[#062119] font-bold text-[14px] px-6 py-3 rounded-xl inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {savingConfig ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>حفظ التغييرات</span>
                </button>
              </form>
            )}

            {/* TAB 2: TRIPS MANAGEMENT */}
            {activeTab === 'trips' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#e5cb89]">إدارة رحلات الحج والعمرة</h2>
                    <p className="text-[12px] text-[#b9c5bd]">أضف رحلات جديدة أو عدّل الأسعار أو احذف رحلات منتهية.</p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewTrip}
                    className="gold-btn-gradient text-[#062119] font-bold text-[13px] px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة رحلة</span>
                  </button>
                </div>

                {trips.length === 0 ? (
                  <div className="rounded-2xl border border-[#cfb066]/25 bg-[#092b21]/65 p-10 text-center text-[13.5px] text-[#b9c5bd]">
                    لا توجد رحلات مضافة بعد — اضغط «إضافة رحلة» أو حمّل البيانات الافتراضية.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {trips.map((trip) => (
                      <div
                        key={trip.id}
                        className="rounded-2xl border border-[#cfb066]/35 bg-[#092b21]/90 p-3 flex gap-3 items-stretch"
                      >
                        <div className="w-24 h-24 rounded-xl overflow-hidden border border-[#cfb066]/30 shrink-0">
                          <ResilientImage src={trip.image} alt={trip.title} />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h3 className="text-[14.5px] font-bold text-[#f7f3e8] truncate">{trip.title}</h3>
                            <p className="text-[12px] text-[#b9c5bd]">{trip.hijriDate} · {trip.duration}</p>
                            <p className="text-[14px] font-extrabold text-[#e5cb89] tabular-nums mt-0.5">
                              {formatIqd(trip.priceIqd)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => setEditingTrip({ data: { ...trip }, isNew: false })}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#0d362a] border border-[#cfb066]/35 text-[#e5cb89] text-[12px] font-bold inline-flex items-center justify-center gap-1 hover:bg-[#144636]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>تعديل</span>
                            </button>
                            {confirmDeleteTripId === trip.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteTrip(trip.id)}
                                className="py-1.5 px-3 rounded-lg bg-red-600 text-white text-[12px] font-bold"
                              >
                                تأكيد الحذف
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTripId(trip.id)}
                                className="py-1.5 px-2.5 rounded-lg border border-red-400/35 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                                aria-label="حذف الرحلة"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: STORE MANAGEMENT */}
            {activeTab === 'store' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#e5cb89]">إدارة منتجات المتجر</h2>
                    <p className="text-[12px] text-[#b9c5bd]">أضف منتجات جديدة أو عدّل الأسعار والأوصاف والصور.</p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewProduct}
                    className="gold-btn-gradient text-[#062119] font-bold text-[13px] px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة منتج</span>
                  </button>
                </div>

                {products.length === 0 ? (
                  <div className="rounded-2xl border border-[#cfb066]/25 bg-[#092b21]/65 p-10 text-center text-[13.5px] text-[#b9c5bd]">
                    لا توجد منتجات مضافة بعد — اضغط «إضافة منتج» أو حمّل البيانات الافتراضية.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {products.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-2xl border border-[#cfb066]/35 bg-[#092b21]/90 p-3 flex gap-3 items-stretch"
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#cfb066]/30 shrink-0 bg-[#062119] flex items-center justify-center">
                          {p.image ? (
                            <ResilientImage src={p.image} alt={p.name} />
                          ) : p.illustrationType ? (
                            <StoreProductIllustration type={p.illustrationType} />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h3 className="text-[14.5px] font-bold text-[#f7f3e8] truncate">{p.name}</h3>
                            <p className="text-[11.5px] text-[#b9c5bd] truncate">{p.category}</p>
                            <p className="text-[14px] font-extrabold text-[#e5cb89] tabular-nums mt-0.5">
                              {formatIqd(p.priceIqd)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct({ data: { ...p }, isNew: false })}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#0d362a] border border-[#cfb066]/35 text-[#e5cb89] text-[12px] font-bold inline-flex items-center justify-center gap-1 hover:bg-[#144636]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>تعديل</span>
                            </button>
                            {confirmDeleteProductId === p.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="py-1.5 px-3 rounded-lg bg-red-600 text-white text-[12px] font-bold"
                              >
                                تأكيد الحذف
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(p.id)}
                                className="py-1.5 px-2.5 rounded-lg border border-red-400/35 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                                aria-label="حذف المنتج"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* TRIP EDITOR MODAL */}
      {editingTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveTrip}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#cfb066]/50 bg-[#07261c] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#cfb066]/20">
              <h3 className="text-[17px] font-bold text-[#e5cb89]">
                {editingTrip.isNew ? 'إضافة رحلة جديدة' : 'تعديل الرحلة'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTrip(null)}
                className="w-8 h-8 rounded-full bg-[#0d362a] text-[#b9c5bd] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">عنوان الرحلة</label>
                <input
                  required
                  value={editingTrip.data.title}
                  onChange={(e) =>
                    setEditingTrip((p) => (p ? { ...p, data: { ...p.data, title: e.target.value } } : null))
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">العنوان المختصر</label>
                <input
                  required
                  value={editingTrip.data.shortTitle}
                  onChange={(e) =>
                    setEditingTrip((p) => (p ? { ...p, data: { ...p.data, shortTitle: e.target.value } } : null))
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">السعر (دينار عراقي)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={editingTrip.data.priceIqd}
                  onChange={(e) =>
                    setEditingTrip((p) =>
                      p ? { ...p, data: { ...p.data, priceIqd: Number(e.target.value) } } : null
                    )
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8] tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">التاريخ الهجري</label>
                <input
                  required
                  value={editingTrip.data.hijriDate}
                  onChange={(e) =>
                    setEditingTrip((p) => (p ? { ...p, data: { ...p.data, hijriDate: e.target.value } } : null))
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">المدة</label>
                <input
                  required
                  value={editingTrip.data.duration}
                  onChange={(e) =>
                    setEditingTrip((p) => (p ? { ...p, data: { ...p.data, duration: e.target.value } } : null))
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">مدينة الانطلاق</label>
                <input
                  required
                  value={editingTrip.data.departureCity}
                  onChange={(e) =>
                    setEditingTrip((p) =>
                      p ? { ...p, data: { ...p.data, departureCity: e.target.value } } : null
                    )
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">السكن</label>
                <input
                  required
                  value={editingTrip.data.accommodation}
                  onChange={(e) =>
                    setEditingTrip((p) =>
                      p ? { ...p, data: { ...p.data, accommodation: e.target.value } } : null
                    )
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">الطعام</label>
                <input
                  required
                  value={editingTrip.data.meals}
                  onChange={(e) =>
                    setEditingTrip((p) => (p ? { ...p, data: { ...p.data, meals: e.target.value } } : null))
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89]">مسار الرحلة</label>
              <input
                required
                value={editingTrip.data.route}
                onChange={(e) =>
                  setEditingTrip((p) => (p ? { ...p, data: { ...p.data, route: e.target.value } } : null))
                }
                className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89]">صورة الرحلة (اختر صورة جاهزة أو ضع رابط صورة)</label>
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {IMAGE_PRESETS.slice(0, 3).map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() =>
                      setEditingTrip((p) => (p ? { ...p, data: { ...p.data, image: preset.url } } : null))
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                      editingTrip.data.image === preset.url
                        ? 'gold-btn-gradient text-[#062119] border-[#e5cb89]'
                        : 'border-[#cfb066]/30 text-[#e5cb89] bg-[#092b21]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                dir="ltr"
                value={editingTrip.data.image}
                onChange={(e) =>
                  setEditingTrip((p) => (p ? { ...p, data: { ...p.data, image: e.target.value } } : null))
                }
                className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[12px] text-[#f7f3e8] text-left"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89]">الخدمات المشمولة (كل خدمة بسطر)</label>
              <textarea
                rows={4}
                value={editingTrip.data.includes.join('\n')}
                onChange={(e) =>
                  setEditingTrip((p) =>
                    p ? { ...p, data: { ...p.data, includes: e.target.value.split('\n') } } : null
                  )
                }
                className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={savingTrip}
                className="flex-1 gold-btn-gradient text-[#062119] font-bold text-[14px] py-3 rounded-xl inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {savingTrip && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>حفظ الرحلة</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingTrip(null)}
                className="px-4 py-3 rounded-xl border border-[#cfb066]/35 text-[#e5cb89] text-[13px] font-semibold"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCT EDITOR MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#cfb066]/50 bg-[#07261c] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#cfb066]/20">
              <h3 className="text-[17px] font-bold text-[#e5cb89]">
                {editingProduct.isNew ? 'إضافة منتج جديد' : 'تعديل المنتج'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-8 h-8 rounded-full bg-[#0d362a] text-[#b9c5bd] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">اسم المنتج</label>
                <input
                  required
                  value={editingProduct.data.name}
                  onChange={(e) =>
                    setEditingProduct((p) => (p ? { ...p, data: { ...p.data, name: e.target.value } } : null))
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">السعر (دينار عراقي)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={editingProduct.data.priceIqd}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, data: { ...p.data, priceIqd: Number(e.target.value) } } : null
                    )
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8] tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">وصف مختصر</label>
                <input
                  value={editingProduct.data.subtitle}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, data: { ...p.data, subtitle: e.target.value } } : null
                    )
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] text-[#e5cb89]">التصنيف</label>
                <input
                  required
                  value={editingProduct.data.category}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, data: { ...p.data, category: e.target.value } } : null
                    )
                  }
                  className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89]">التفاصيل</label>
              <textarea
                rows={3}
                value={editingProduct.data.description}
                onChange={(e) =>
                  setEditingProduct((p) =>
                    p ? { ...p, data: { ...p.data, description: e.target.value } } : null
                  )
                }
                className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89]">صورة المنتج (جاهزة أو رابط صورة)</label>
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {IMAGE_PRESETS.slice(3).map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() =>
                      setEditingProduct((p) =>
                        p ? { ...p, data: { ...p.data, image: preset.url, illustrationType: undefined } } : null
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                      editingProduct.data.image === preset.url
                        ? 'gold-btn-gradient text-[#062119] border-[#e5cb89]'
                        : 'border-[#cfb066]/30 text-[#e5cb89] bg-[#092b21]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                dir="ltr"
                value={editingProduct.data.image ?? ''}
                onChange={(e) =>
                  setEditingProduct((p) => (p ? { ...p, data: { ...p.data, image: e.target.value } } : null))
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[12px] text-[#f7f3e8] text-left"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={savingProduct}
                className="flex-1 gold-btn-gradient text-[#062119] font-bold text-[14px] py-3 rounded-xl inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {savingProduct && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>حفظ المنتج</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-3 rounded-xl border border-[#cfb066]/35 text-[#e5cb89] text-[13px] font-semibold"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
