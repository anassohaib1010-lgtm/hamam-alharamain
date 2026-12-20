import type { ReactNode } from 'react';

export function KaabaEmblem({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-white p-[3px] border border-[#cfb066]/75 shadow-[0_4px_12px_rgba(0,0,0,0.42)] overflow-hidden ${className}`}
    >
      <img
        src="/assets/aistudio/image_18d5bdf4_2644dacc.jpg"
        alt="شعار حمام الحرمين"
        className="w-full h-full object-contain rounded-[8px]"
      />
    </div>
  );
}

export function CornerGeometricPattern({ position = 'top-left' }: { position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }) {
  const transforms: Record<string, string> = {
    'top-left': '',
    'top-right': 'scaleX(-1)',
    'bottom-left': 'scaleY(-1)',
    'bottom-right': 'scale(-1, -1)',
  };

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none select-none w-full h-full"
      style={{ transform: transforms[position] }}
    >
      <g stroke="#cfb066" strokeOpacity="0.28" strokeWidth="0.9">
        {/* Lattice geometric Islamic star lines */}
        <path d="M0 24 L24 0 L48 24 L24 48 Z" />
        <path d="M48 24 L72 0 L96 24 L72 48 Z" />
        <path d="M0 72 L24 48 L48 72 L24 96 Z" />
        <path d="M0 0 L68 68" />
        <path d="M28 0 L0 28" />
        <path d="M62 0 L0 62" />
        <path d="M96 0 L0 96" />
        <circle cx="24" cy="24" r="6" />
        <circle cx="24" cy="24" r="11" strokeDasharray="2 3" />
        <circle cx="72" cy="24" r="5" strokeOpacity="0.18" />
        <circle cx="24" cy="72" r="5" strokeOpacity="0.18" />
      </g>
    </svg>
  );
}

export function CardCornerBrackets({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`} aria-hidden="true">
      {/* Top-right ornament */}
      <svg viewBox="0 0 36 36" fill="none" className="absolute top-0 right-0 w-9 h-9 text-[#cfb066]/70">
        <path d="M35 1H14C14 8 8 14 1 14" stroke="currentColor" strokeWidth="1.2" />
        <path d="M35 6H19C19 12 12 19 6 19" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
        <path d="M27 1L35 9" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.5" />
      </svg>
      {/* Top-left ornament */}
      <svg viewBox="0 0 36 36" fill="none" className="absolute top-0 left-0 w-9 h-9 text-[#cfb066]/70 -scale-x-100">
        <path d="M35 1H14C14 8 8 14 1 14" stroke="currentColor" strokeWidth="1.2" />
        <path d="M35 6H19C19 12 12 19 6 19" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
        <path d="M27 1L35 9" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.5" />
      </svg>
      {/* Bottom-right ornament */}
      <svg viewBox="0 0 36 36" fill="none" className="absolute bottom-0 right-0 w-9 h-9 text-[#cfb066]/65 -scale-y-100">
        <path d="M35 1H14C14 8 8 14 1 14" stroke="currentColor" strokeWidth="1.2" />
        <path d="M35 6H19C19 12 12 19 6 19" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
      </svg>
      {/* Bottom-left ornament */}
      <svg viewBox="0 0 36 36" fill="none" className="absolute bottom-0 left-0 w-9 h-9 text-[#cfb066]/65 scale-[-1]">
        <path d="M35 1H14C14 8 8 14 1 14" stroke="currentColor" strokeWidth="1.2" />
        <path d="M35 6H19C19 12 12 19 6 19" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
      </svg>
    </div>
  );
}

export function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.17-.48-.29z" />
    </svg>
  );
}

// Bespoke studio SVG product illustrations layered over real generated Haram backdrops
export function StoreProductIllustration({ type }: { type: 'dates' | 'ihram' | 'bag' }): ReactNode {
  if (type === 'dates') {
    return (
      <svg viewBox="0 0 180 140" className="w-[82%] h-auto drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]" aria-hidden="true">
        <defs>
          <linearGradient id="brassBowl" x1="20" y1="68" x2="160" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e5c87e" />
            <stop offset="45%" stopColor="#a9843b" />
            <stop offset="100%" stopColor="#5e4418" />
          </linearGradient>
          <radialGradient id="dateGloss" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#8b4d2b" />
            <stop offset="55%" stopColor="#4c2312" />
            <stop offset="100%" stopColor="#260f07" />
          </radialGradient>
        </defs>
        {/* Mound of glossy Ajwa dates */}
        <ellipse cx="90" cy="68" rx="44" ry="20" fill="#2d1308" />
        {[
          [66, 62, -16], [82, 54, 12], [98, 52, -8], [114, 62, 18],
          [56, 70, -24], [74, 66, 6], [90, 62, -4], [106, 67, 14], [124, 70, 22],
          [64, 76, -8], [84, 74, 4], [101, 74, -10], [118, 76, 12],
          [88, 44, -6], [74, 52, -20], [105, 55, 16],
        ].map(([cx, cy, rot], idx) => (
          <g key={idx} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <ellipse rx="11.5" ry="7.2" fill="url(#dateGloss)" />
            <ellipse cx="-3" cy="-2.5" rx="4" ry="1.8" fill="#c78355" fillOpacity="0.32" />
          </g>
        ))}
        {/* Ornate brass pedestal bowl */}
        <path d="M28 74C28 104 52 120 90 120C128 120 152 104 152 74H28Z" fill="url(#brassBowl)" stroke="#f0d998" strokeWidth="1" strokeOpacity="0.55" />
        <ellipse cx="90" cy="74" rx="62" ry="7.5" fill="#705121" stroke="#ecd18c" strokeWidth="1.2" strokeOpacity="0.65" />
        <path d="M62 117L58 129H122L118 117" fill="#7d5f26" stroke="#dfc178" strokeWidth="0.9" strokeOpacity="0.45" />
        {/* Engraved motif on bowl */}
        <path d="M44 92 Q67 104 90 92 Q113 104 136 92" fill="none" stroke="#f7e3ab" strokeOpacity="0.4" strokeWidth="1.2" />
      </svg>
    );
  }

  if (type === 'ihram') {
    return (
      <svg viewBox="0 0 180 140" className="w-[82%] h-auto drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)]" aria-hidden="true">
        <defs>
          <linearGradient id="cottonTop" x1="25" y1="32" x2="155" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fdfcfa" />
            <stop offset="65%" stopColor="#ede9e0" />
            <stop offset="100%" stopColor="#d4cfc4" />
          </linearGradient>
          <linearGradient id="cottonFold" x1="25" y1="78" x2="155" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e5e1d8" />
            <stop offset="100%" stopColor="#b8b2a5" />
          </linearGradient>
        </defs>
        {/* Bottom folded towel */}
        <path d="M30 88C30 80 38 75 48 75H136C146 75 152 80 152 88V110C152 118 144 122 134 122H44C34 122 30 116 30 108V88Z" fill="url(#cottonFold)" />
        <path d="M36 98H146" stroke="#c8c2b5" strokeWidth="1.2" />
        {/* Top folded towel */}
        <path d="M26 62C26 51 35 44 48 44H132C145 44 154 51 154 62V82C154 90 146 96 135 96H44C34 96 26 90 26 82V62Z" fill="url(#cottonTop)" />
        {/* Side rolled cloth edge */}
        <ellipse cx="38" cy="71" rx="11" ry="18" fill="#dfd9cd" stroke="#f7f5f0" strokeWidth="1" />
        <ellipse cx="38" cy="71" rx="5.5" ry="9" fill="#c7c1b3" />
        {/* Soft woven stripes */}
        <path d="M56 60H142M56 65H142" stroke="#d5cfc2" strokeWidth="1" strokeDasharray="2 2" />
        {/* Gold ribbon band */}
        <rect x="86" y="44" width="16" height="78" fill="#cfb066" fillOpacity="0.88" />
        <rect x="89" y="44" width="10" height="78" fill="none" stroke="#f3dfaa" strokeOpacity="0.65" strokeWidth="0.9" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 140" className="w-[78%] h-auto drop-shadow-[0_14px_20px_rgba(0,0,0,0.68)]" aria-hidden="true">
      <defs>
        <linearGradient id="bagBody" x1="48" y1="22" x2="132" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2c3532" />
          <stop offset="55%" stopColor="#161f1c" />
          <stop offset="100%" stopColor="#0d1311" />
        </linearGradient>
        <linearGradient id="bagGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecd291" />
          <stop offset="100%" stopColor="#a7843d" />
        </linearGradient>
      </defs>
      {/* Top carry handle */}
      <path d="M74 28C74 16 106 16 106 28" fill="none" stroke="#394440" strokeWidth="6" strokeLinecap="round" />
      {/* Side strap hints */}
      <path d="M46 72C39 76 38 96 44 108" fill="none" stroke="#1b2421" strokeWidth="7" strokeLinecap="round" />
      <path d="M134 72C141 76 142 96 136 108" fill="none" stroke="#1b2421" strokeWidth="7" strokeLinecap="round" />
      {/* Main backpack silhouette */}
      <path d="M52 54C52 34 68 24 90 24C112 24 128 34 128 54V112C128 122 120 128 109 128H71C60 128 52 122 52 112V54Z" fill="url(#bagBody)" stroke="#485651" strokeWidth="1.2" />
      {/* Front curved pocket */}
      <path d="M59 78C59 70 66 66 76 66H104C114 66 121 70 121 78V110C121 117 115 121 107 121H73C65 121 59 117 59 110V78Z" fill="#1c2623" stroke="#3b4843" strokeWidth="1" />
      {/* Gold zipper line */}
      <path d="M62 76C68 71 112 71 118 76" fill="none" stroke="url(#bagGold)" strokeWidth="2" strokeLinecap="round" />
      {/* Embroidered gold emblem */}
      <rect x="81" y="45" width="18" height="16" rx="4" fill="#0d2a21" stroke="url(#bagGold)" strokeWidth="1.2" />
      <path d="M90 48.5L95 51.2L90 54L85 51.2L90 48.5Z" fill="url(#bagGold)" />
      <path d="M85 53.5L90 56L95 53.5" fill="none" stroke="url(#bagGold)" strokeWidth="1.3" />
    </svg>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0e392c] via-[#08261d] to-[#041812]">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${className}`}
        onError={(e) => {
          e.currentTarget.style.opacity = '0';
        }}
      />
      {fallbackTitle && (
        <span className="sr-only">{fallbackTitle}</span>
      )}
    </div>
  );
}
