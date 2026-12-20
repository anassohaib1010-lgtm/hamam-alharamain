import { Building2, CalendarDays, CheckCircle2, ChevronRight, MapPin, Utensils } from 'lucide-react';
import { formatIqd } from '../data/appData';
import type { TripPackage } from '../types';
import { CardCornerBrackets, ResilientImage, WhatsAppIcon } from './Ornaments';

interface TripDetailsViewProps {
  trip: TripPackage;
  onBack: () => void;
  onBookWhatsapp: (trip: TripPackage) => void;
}

export function TripDetailsView({ trip, onBack, onBookWhatsapp }: TripDetailsViewProps) {
  return (
    <div className="space-y-4 pb-6 animate-fade-soft">
      {/* Screen Top Bar Matching Mockup */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full border border-[#cfb066]/45 bg-[#0a3024] text-[#e5cb89] flex items-center justify-center hover:bg-[#124335] transition-colors shrink-0"
          aria-label="رجوع إلى الرحلات"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <h1 className="text-[20px] font-bold text-[#f7f3e8]">تفاصيل الرحلة</h1>
      </div>

      {/* Hero Photo Card with Gold Filigree Corners */}
      <div className="relative h-[196px] rounded-2xl overflow-hidden border border-[#cfb066]/65 shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
        <div className="absolute inset-0">
          <ResilientImage src={trip.image} alt={trip.title} />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6, 26, 20, 0.72) 0%, rgba(11, 25, 34, 0.25) 55%, rgba(6, 26, 20, 0.85) 100%)',
          }}
        />
        <CardCornerBrackets />

        <div className="relative z-10 h-full flex flex-col justify-between p-5 text-center">
          <div>
            <h2 className="text-[24px] font-bold text-[#f7f3e8] drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
              {trip.shortTitle}
            </h2>
            <p className="text-[22px] font-extrabold text-[#e5cb89] tabular-nums mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
              {formatIqd(trip.priceIqd)}
            </p>
          </div>
          <p className="text-[12px] text-[#f2efe5]/90 tabular-nums">
            الانطلاق: {trip.hijriDate} · {trip.departureCity}
          </p>
        </div>
      </div>

      {/* Key Specs Card (Matching exact rows from mockup: السكن، الطعام، المدة) */}
      <div className="rounded-2xl border border-[#cfb066]/35 bg-[#092b21]/92 divide-y divide-[#cfb066]/18 overflow-hidden">
        <div className="flex items-center gap-3.5 px-4 py-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#0e392c] border border-[#cfb066]/30 flex items-center justify-center text-[#cfb066] shrink-0">
            <Building2 className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] text-[#b9c5bd] block">السكن</span>
            <p className="text-[14px] font-semibold text-[#f7f3e8]">{trip.accommodation}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-4 py-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#0e392c] border border-[#cfb066]/30 flex items-center justify-center text-[#cfb066] shrink-0">
            <Utensils className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] text-[#b9c5bd] block">الطعام</span>
            <p className="text-[14px] font-semibold text-[#f7f3e8]">{trip.meals}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-4 py-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#0e392c] border border-[#cfb066]/30 flex items-center justify-center text-[#cfb066] shrink-0">
            <CalendarDays className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] text-[#b9c5bd] block">المدة</span>
            <p className="text-[14px] font-semibold text-[#f7f3e8] tabular-nums">{trip.duration}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-4 py-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#0e392c] border border-[#cfb066]/30 flex items-center justify-center text-[#cfb066] shrink-0">
            <MapPin className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] text-[#b9c5bd] block">مسار الرحلة</span>
            <p className="text-[13px] font-medium text-[#f2efe5]">{trip.route}</p>
          </div>
        </div>
      </div>

      {/* Included Services */}
      <div className="rounded-2xl border border-[#cfb066]/25 bg-[#08261d]/75 p-4 space-y-2.5">
        <h3 className="text-[14px] font-bold text-[#e5cb89]">الخدمات المشمولة في الباقة</h3>
        <ul className="space-y-2">
          {trip.includes.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#e7e2d5]">
              <CheckCircle2 className="w-4 h-4 text-[#22b859] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Big Green WhatsApp Booking CTA Matching Mockup */}
      <button
        type="button"
        onClick={() => onBookWhatsapp(trip)}
        className="w-full py-3.5 px-5 rounded-xl bg-[#22b859] hover:bg-[#1fa450] text-white font-bold text-[15px] flex items-center justify-center gap-2.5 shadow-[0_10px_24px_rgba(34,184,89,0.28)] active:scale-[0.99] transition-all"
      >
        <WhatsAppIcon className="w-5 h-5" />
        <span>احجز عبر واتساب</span>
      </button>
    </div>
  );
}
