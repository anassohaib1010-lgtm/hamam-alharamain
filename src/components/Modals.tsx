import { useMemo, useState } from 'react';
import { Check, Copy, MapPin, Minus, Navigation, Plus, Trash2, X } from 'lucide-react';
import { formatIqd, IRAQ_AND_HARAM_CITIES } from '../data/appData';
import type { AppSettings, CartItem, CityOption, StoreProduct, TripPackage } from '../types';
import { buildStoreWhatsappUrl, buildTripWhatsappUrl, sanitizeWhatsappNumber } from '../utils/whatsapp';
import { CALCULATION_METHODS } from '../utils/prayerUtils';
import { ResilientImage, StoreProductIllustration, WhatsAppIcon } from './Ornaments';

function SheetWrapper({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs">
      <button type="button" className="absolute inset-0" aria-label="إغلاق النافذة" onClick={onClose} />
      <div className="relative w-full max-w-[400px] max-h-[82vh] flex flex-col rounded-t-3xl border-t border-x border-[#cfb066]/55 bg-[#07261c] shadow-[0_-14px_45px_rgba(0,0,0,0.7)] animate-sheet-up">
        <div className="pt-2.5 pb-3 px-5 border-b border-[#cfb066]/20 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#cfb066]/35 mx-auto mb-3" />
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[17px] font-bold text-[#e5cb89]">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#0d362a] border border-[#cfb066]/30 text-[#e5cb89] flex items-center justify-center hover:bg-[#134636]"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto phone-scroll px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

// 1. City Picker Sheet
export function CityPickerModal({
  selectedCityId,
  isUsingGps,
  onSelectCity,
  onUseGps,
  onClose,
}: {
  selectedCityId: string;
  isUsingGps: boolean;
  onSelectCity: (city: CityOption) => void;
  onUseGps: () => void;
  onClose: () => void;
}) {
  return (
    <SheetWrapper title="اختيار المدينة لمواقيت الصلاة" onClose={onClose}>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => {
            onUseGps();
            onClose();
          }}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-[13px] transition-colors ${
            isUsingGps
              ? 'gold-btn-gradient text-[#062119]'
              : 'bg-[#0e392c] border border-[#cfb066]/45 text-[#e5cb89] hover:bg-[#134837]'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>تحديد الموقع تلقائياً (GPS)</span>
        </button>

        <div className="divide-y divide-[#cfb066]/15 rounded-2xl border border-[#cfb066]/30 bg-[#092b21]/80 overflow-hidden">
          {IRAQ_AND_HARAM_CITIES.map((city) => {
            const active = !isUsingGps && selectedCityId === city.id;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => {
                  onSelectCity(city);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 text-right transition-colors ${
                  active ? 'bg-[#cfb066]/18 text-[#e5cb89]' : 'text-[#f7f3e8] hover:bg-[#0e392c]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className={`w-4 h-4 ${active ? 'text-[#e5cb89]' : 'text-[#cfb066]/70'}`} />
                  <span className="text-[14px] font-semibold">{city.nameAr}</span>
                  <span className="text-[11px] text-[#b9c5bd]">{city.countryAr}</span>
                </div>
                {active && <Check className="w-4 h-4 text-[#e5cb89]" />}
              </button>
            );
          })}
        </div>
      </div>
    </SheetWrapper>
  );
}

// 1b. Calculation Method & Asr Madhab Sheet
export function CalculationMethodModal({
  selectedMethod,
  asrSchool,
  defaultCityMethodLabel,
  onSelectMethod,
  onSelectAsrSchool,
  onClose,
}: {
  selectedMethod: 'auto' | number;
  asrSchool: 0 | 1;
  defaultCityMethodLabel: string;
  onSelectMethod: (method: 'auto' | number) => void;
  onSelectAsrSchool: (school: 0 | 1) => void;
  onClose: () => void;
}) {
  return (
    <SheetWrapper title="طريقة حساب المواقيت والمذهب" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold text-[#e5cb89]">المذهب الفقهي لصلاة العصر</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 0 as const, label: 'الشافعي / الجمهور' },
              { value: 1 as const, label: 'الحنفي' },
            ].map((opt) => {
              const active = asrSchool === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSelectAsrSchool(opt.value)}
                  className={`py-2.5 px-3 rounded-xl text-[13px] font-bold border transition-colors ${
                    active
                      ? 'gold-btn-gradient text-[#062119] border-[#e5cb89]'
                      : 'bg-[#092b21] border-[#cfb066]/35 text-[#f7f3e8] hover:bg-[#0e392c]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold text-[#e5cb89]">جهة الحساب المعتمدة</p>
          <div className="divide-y divide-[#cfb066]/15 rounded-2xl border border-[#cfb066]/30 bg-[#092b21]/80 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                onSelectMethod('auto');
                onClose();
              }}
              className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-right transition-colors ${
                selectedMethod === 'auto'
                  ? 'bg-[#cfb066]/18 text-[#e5cb89]'
                  : 'text-[#f7f3e8] hover:bg-[#0e392c]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold">تلقائي حسب المدينة</div>
                <div className="text-[11px] text-[#b9c5bd] truncate">{defaultCityMethodLabel}</div>
              </div>
              {selectedMethod === 'auto' && <Check className="w-4 h-4 text-[#e5cb89] shrink-0" />}
            </button>

            {CALCULATION_METHODS.map((m) => {
              const active = selectedMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelectMethod(m.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-right transition-colors ${
                    active ? 'bg-[#cfb066]/18 text-[#e5cb89]' : 'text-[#f7f3e8] hover:bg-[#0e392c]'
                  }`}
                >
                  <span className="text-[13px] font-semibold leading-snug">{m.labelAr}</span>
                  {active && <Check className="w-4 h-4 text-[#e5cb89] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SheetWrapper>
  );
}

// Date Picker Sheet (Day / Month / Year) for Prayer Times
const ARABIC_MONTH_OPTIONS = [
  { value: 1, label: 'يناير (1)' },
  { value: 2, label: 'فبراير (2)' },
  { value: 3, label: 'مارس (3)' },
  { value: 4, label: 'أبريل (4)' },
  { value: 5, label: 'مايو (5)' },
  { value: 6, label: 'يونيو (6)' },
  { value: 7, label: 'يوليو (7)' },
  { value: 8, label: 'أغسطس (8)' },
  { value: 9, label: 'سبتمبر (9)' },
  { value: 10, label: 'أكتوبر (10)' },
  { value: 11, label: 'نوفمبر (11)' },
  { value: 12, label: 'ديسمبر (12)' },
];

export function DatePickerModal({
  currentDateIso,
  todayIso,
  onSelectDate,
  onClose,
}: {
  currentDateIso: string;
  todayIso: string;
  onSelectDate: (dateIso: string | null) => void;
  onClose: () => void;
}) {
  const [initY, initM, initD] = currentDateIso.split('-').map((n) => Number.parseInt(n, 10));
  const [year, setYear] = useState(Number.isNaN(initY) ? new Date().getFullYear() : initY);
  const [month, setMonth] = useState(Number.isNaN(initM) ? new Date().getMonth() + 1 : initM);
  const [day, setDay] = useState(Number.isNaN(initD) ? new Date().getDate() : initD);

  const daysInMonth = useMemo(() => new Date(year, month, 0).getDate(), [year, month]);
  const clampedDay = Math.min(day, daysInMonth);

  const years = useMemo(() => {
    const base = new Date().getFullYear();
    const list: number[] = [];
    for (let y = base - 10; y <= base + 20; y += 1) {
      list.push(y);
    }
    return list;
  }, []);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    onSelectDate(iso === todayIso ? null : iso);
    onClose();
  };

  return (
    <SheetWrapper title="تغيير التاريخ لمواقيت الصلاة" onClose={onClose}>
      <form onSubmit={handleApply} className="space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-[#e5cb89] block">اليوم</label>
            <select
              value={clampedDay}
              onChange={(e) => setDay(Number(e.target.value))}
              className="w-full rounded-xl border border-[#cfb066]/40 bg-[#092b21] px-2.5 py-2.5 text-[14px] font-bold text-[#f7f3e8] tabular-nums focus:outline-none focus:border-[#e5cb89]"
            >
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d} className="bg-[#092b21] text-[#f7f3e8]">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-[#e5cb89] block">الشهر</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full rounded-xl border border-[#cfb066]/40 bg-[#092b21] px-2 py-2.5 text-[13px] font-bold text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89]"
            >
              {ARABIC_MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value} className="bg-[#092b21] text-[#f7f3e8]">
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-[#e5cb89] block">السنة</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full rounded-xl border border-[#cfb066]/40 bg-[#092b21] px-2 py-2.5 text-[14px] font-bold text-[#f7f3e8] tabular-nums focus:outline-none focus:border-[#e5cb89]"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-[#092b21] text-[#f7f3e8]">
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="submit"
            className="flex-1 gold-btn-gradient text-[#062119] font-bold text-[14px] py-3 rounded-xl"
          >
            عرض مواقيت هذا اليوم
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectDate(null);
              onClose();
            }}
            className="px-4 py-3 rounded-xl border border-[#cfb066]/40 bg-[#0d362a] text-[#e5cb89] text-[13px] font-bold whitespace-nowrap"
          >
            رجوع لليوم
          </button>
        </div>
      </form>
    </SheetWrapper>
  );
}

// 2. Cart Drawer Sheet
export function CartDrawerModal({
  cart,
  products,
  whatsappNumber,
  officeName,
  onUpdateQty,
  onClearCart,
  onClose,
}: {
  cart: CartItem[];
  products: StoreProduct[];
  whatsappNumber: string;
  officeName: string;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onClose: () => void;
}) {
  const enriched = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter(Boolean) as Array<{ productId: string; quantity: number; product: StoreProduct }>;
  }, [cart, products]);

  const totalIqd = enriched.reduce((sum, entry) => sum + entry.product.priceIqd * entry.quantity, 0);
  const whatsappUrl = buildStoreWhatsappUrl({
    whatsappNumber,
    officeName,
    cart,
    products,
  });

  return (
    <SheetWrapper title={`سلة المشتريات (${enriched.reduce((s, e) => s + e.quantity, 0)})`} onClose={onClose}>
      {enriched.length === 0 ? (
        <div className="py-10 text-center space-y-2">
          <p className="text-[15px] font-semibold text-[#f7f3e8]">السلة فارغة حالياً</p>
          <p className="text-[12px] text-[#b9c5bd]">أضف منتجات من المتجر لإرسال طلبك عبر واتساب</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-[#cfb066]/18 rounded-2xl border border-[#cfb066]/30 bg-[#092b21]/85 overflow-hidden">
            {enriched.map(({ productId, quantity, product }) => (
              <div key={productId} className="flex items-center gap-3 p-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#cfb066]/35 shrink-0 bg-[#0a3024]">
                  {product.image ? (
                    <ResilientImage src={product.image} alt={product.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-1 bg-[#08261d]">
                      {product.illustrationType && <StoreProductIllustration type={product.illustrationType} />}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-bold text-[#f7f3e8] truncate">{product.name}</p>
                  <p className="text-[12px] text-[#e5cb89] tabular-nums">
                    {formatIqd(product.priceIqd * quantity)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(productId, 1)}
                    className="w-7 h-7 rounded-lg gold-btn-gradient text-[#062119] flex items-center justify-center"
                    aria-label="زيادة"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-[13px] font-bold text-[#f7f3e8] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(productId, -1)}
                    className="w-7 h-7 rounded-lg bg-[#0d362a] border border-[#cfb066]/30 text-[#e5cb89] flex items-center justify-center"
                    aria-label="إنقاص"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between px-1 py-2 border-t border-[#cfb066]/20">
            <span className="text-[14px] font-semibold text-[#b9c5bd]">المجموع الكلي</span>
            <span className="text-[18px] font-extrabold text-[#e5cb89] tabular-nums">
              {formatIqd(totalIqd)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl bg-[#22b859] hover:bg-[#1fa450] text-white font-bold text-[14px] flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(34,184,89,0.28)]"
            >
              <WhatsAppIcon className="w-4.5 h-4.5" />
              <span>إرسال الطلب عبر واتساب</span>
            </a>
            <button
              type="button"
              onClick={onClearCart}
              className="w-11 h-11 rounded-xl border border-red-400/35 bg-red-500/10 text-red-300 flex items-center justify-center hover:bg-red-500/20"
              aria-label="إفراغ السلة"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </SheetWrapper>
  );
}

// 4. WhatsApp Booking / Order Confirmation Sheet
export function WhatsappConfirmModal({
  mode,
  trip,
  cart,
  products,
  settings,
  onClose,
  onNotify,
}: {
  mode: 'trip' | 'store';
  trip?: TripPackage;
  cart: CartItem[];
  products: StoreProduct[];
  settings: AppSettings;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [city, setCity] = useState('بغداد');
  const [notes, setNotes] = useState('');

  const whatsappUrl = useMemo(() => {
    if (mode === 'trip' && trip) {
      return buildTripWhatsappUrl({
        whatsappNumber: settings.whatsappNumber,
        officeName: settings.officeName,
        trip,
        customerName,
        customerPhone,
        passengers,
        notes,
      });
    }
    return buildStoreWhatsappUrl({
      whatsappNumber: settings.whatsappNumber,
      officeName: settings.officeName,
      cart,
      products,
      customerName,
      customerPhone,
      city,
      notes,
    });
  }, [mode, trip, cart, products, settings, customerName, customerPhone, passengers, city, notes]);

  const decodedText = useMemo(() => {
    try {
      const urlObj = new URL(whatsappUrl);
      return urlObj.searchParams.get('text') ?? '';
    } catch {
      return '';
    }
  }, [whatsappUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(decodedText);
      onNotify('تم نسخ نص الرسالة بنجاح');
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
  };

  return (
    <SheetWrapper
      title={mode === 'trip' ? 'تأكيد حجز الرحلة عبر واتساب' : 'إرسال طلب المتجر عبر واتساب'}
      onClose={onClose}
    >
      <div className="space-y-3.5">
        {mode === 'trip' && trip && (
          <div className="rounded-xl border border-[#cfb066]/35 bg-[#092b21] p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[14px] font-bold text-[#f7f3e8]">{trip.title}</p>
              <p className="text-[11px] text-[#b9c5bd] tabular-nums">{trip.hijriDate} · {trip.duration}</p>
            </div>
            <span className="text-[13px] font-extrabold text-[#e5cb89] tabular-nums whitespace-nowrap">
              {formatIqd(trip.priceIqd * passengers)}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div className="col-span-2 space-y-1">
            <label className="text-[12px] text-[#e5cb89] font-semibold">الاسم الكامل (اختياري)</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="مثال: أحمد علي"
              className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[12px] text-[#e5cb89] font-semibold">رقم الهاتف</label>
            <input
              type="tel"
              dir="ltr"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="077..."
              className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8] text-left tabular-nums focus:outline-none focus:border-[#e5cb89]"
            />
          </div>

          {mode === 'trip' ? (
            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89] font-semibold">عدد المسافرين</label>
              <div className="flex items-center justify-between rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setPassengers((p) => p + 1)}
                  className="w-7 h-7 rounded-lg gold-btn-gradient text-[#062119] flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[14px] font-bold text-[#f7f3e8] tabular-nums">{passengers}</span>
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg bg-[#0d362a] text-[#e5cb89] flex items-center justify-center"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-[12px] text-[#e5cb89] font-semibold">المدينة</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89]"
              />
            </div>
          )}

          <div className="col-span-2 space-y-1">
            <label className="text-[12px] text-[#e5cb89] font-semibold">ملاحظات إضافية</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي تفاصيل أو استفسارات أخرى..."
              className="w-full rounded-xl border border-[#cfb066]/35 bg-[#092b21] px-3 py-2 text-[13px] text-[#f7f3e8] focus:outline-none focus:border-[#e5cb89] resize-none"
            />
          </div>
        </div>

        {/* Message action buttons */}
        <div className="pt-1 flex gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onNotify('جاري فتح محادثة واتساب مع الرسالة الجاهزة')}
            className="flex-1 py-3 px-4 rounded-xl bg-[#22b859] hover:bg-[#1fa450] text-white font-bold text-[14px] flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(34,184,89,0.28)]"
          >
            <WhatsAppIcon className="w-5 h-5" />
            <span>فتح واتساب وإرسال</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-3 rounded-xl border border-[#cfb066]/45 bg-[#0d362a] text-[#e5cb89] hover:bg-[#134636] flex items-center justify-center gap-1.5 text-[12px] font-bold shrink-0"
            aria-label="نسخ نص الرسالة"
          >
            <Copy className="w-4 h-4" />
            <span>نسخ</span>
          </button>
        </div>

        <p className="text-[11px] text-center text-[#b9c5bd] tabular-nums">
          رقم الاستقبال: <span dir="ltr">+{sanitizeWhatsappNumber(settings.whatsappNumber)}</span>
        </p>
      </div>
    </SheetWrapper>
  );
}
