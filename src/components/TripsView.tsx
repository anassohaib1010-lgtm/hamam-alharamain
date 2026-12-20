import { Calendar } from 'lucide-react';
import { APP_IMAGES, formatIqd } from '../data/appData';
import type { TripPackage } from '../types';
import { CardCornerBrackets, KaabaEmblem, ResilientImage } from './Ornaments';

interface TripsViewProps {
  trips: TripPackage[];
  officeName: string;
  onSelectTrip: (trip: TripPackage) => void;
}

export function TripsView({ trips, officeName, onSelectTrip }: TripsViewProps) {
  return (
    <div className="space-y-4 pb-6 animate-fade-soft">
      {/* Page Title */}
      <div className="pt-1">
        <h1 className="text-[28px] leading-tight font-bold text-[#e5cb89] tracking-tight">
          الرحلات
        </h1>
      </div>

      {/* Promotional Hero Banner Matching Mockup */}
      <div className="relative h-[148px] rounded-2xl overflow-hidden border border-[#cfb066]/60 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
        <div className="absolute inset-0">
          <ResilientImage
            src={APP_IMAGES.makkahHero}
            alt="الكعبة المشرفة — رحلات العمرة والحج"
            className="object-center"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6, 26, 20, 0.55) 0%, rgba(7, 30, 22, 0.85) 100%)',
          }}
        />
        <CardCornerBrackets />

        <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center">
          <div className="mb-2 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
            <KaabaEmblem className="w-16 h-16 rounded-2xl" />
          </div>
          <p className="text-[16px] font-bold text-[#f7f3e8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
            اعتمر وحج مع {officeName}
          </p>
        </div>
      </div>

      {/* Trips List Cards Matching Mockup */}
      <div className="space-y-3.5">
        {trips.map((trip) => (
          <button
            key={trip.id}
            type="button"
            onClick={() => onSelectTrip(trip)}
            className="w-full text-right rounded-2xl border border-[#cfb066]/40 bg-[#092b21]/92 overflow-hidden hover:border-[#e5cb89]/75 transition-all active:scale-[0.99] shadow-[0_8px_22px_rgba(0,0,0,0.32)] flex items-stretch gap-3 p-2.5"
          >
            {/* Right Side (RTL start): Details + Gold Price Pill */}
            <div className="flex-1 min-w-0 flex flex-col justify-between py-1 pr-1">
              <div>
                <h2 className="text-[15px] font-bold text-[#f7f3e8] leading-snug line-clamp-2">
                  {trip.title}
                </h2>
                <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#b9c5bd] tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#cfb066] shrink-0" />
                  <span>{trip.hijriDate}</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center justify-center gold-btn-gradient text-[#062119] font-extrabold text-[12px] px-3 py-1 rounded-full tabular-nums shadow-sm whitespace-nowrap">
                  {formatIqd(trip.priceIqd)}
                </span>
                <span className="text-[11px] text-[#e5cb89] font-medium whitespace-nowrap">
                  التفاصيل ←
                </span>
              </div>
            </div>

            {/* Left Side (RTL end): Thumbnail Photo */}
            <div className="w-[116px] h-[108px] rounded-xl overflow-hidden border border-[#cfb066]/35 shrink-0">
              <ResilientImage src={trip.image} alt={trip.title} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
