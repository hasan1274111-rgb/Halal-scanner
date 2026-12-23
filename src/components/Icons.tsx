import React from 'react';
import type { HalalStatus } from '../types';

export function HalalStarSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2L14.9 4.9H19.1V9.1L22 12L19.1 14.9V19.1H14.9L12 22L9.1 19.1H4.9V14.9L2 12L4.9 9.1V4.9H9.1L12 2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M8.5 12.2L10.8 14.5L15.8 9.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StatusBadge({
  status,
  variant = 'product',
  size = 'sm',
}: {
  status: HalalStatus;
  variant?: 'product' | 'ingredient';
  size?: 'sm' | 'md';
}) {
  const label =
    status === 'Halal'
      ? variant === 'product'
        ? 'Halal Suitable'
        : 'Halal'
      : status;

  const styles: Record<HalalStatus, string> = {
    Halal: 'bg-[#DDF8EB] text-[#0A8A54]',
    Mushbooh: 'bg-[#FEF0D7] text-[#B4690E]',
    Haram: 'bg-[#FDE4E4] text-[#D92D20]',
    Unknown: 'bg-[#ECEAE6] text-[#5C5750]',
  };

  const pad = size === 'md' ? 'px-3 py-1.5 text-sm gap-2' : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-lg whitespace-nowrap shrink-0 ${styles[status]} ${pad}`}
    >
      {status === 'Halal' && <HalalStarSvg className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      {status === 'Mushbooh' && (
        <svg viewBox="0 0 20 20" fill="none" className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} aria-hidden="true">
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 7.5C8 6.4 8.9 5.7 10 5.7C11.1 5.7 12 6.4 12 7.5C12 8.4 11.3 9 10.6 9.4C10.1 9.7 10 10.1 10 10.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10" cy="13.8" r="1" fill="currentColor" />
        </svg>
      )}
      {status === 'Haram' && (
        <svg viewBox="0 0 20 20" fill="none" className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} aria-hidden="true">
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4.8 4.8L15.2 15.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
      {status === 'Unknown' && (
        <svg viewBox="0 0 20 20" fill="none" className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} aria-hidden="true">
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10 6V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10" cy="13.8" r="1" fill="currentColor" />
        </svg>
      )}
      <span>{label}</span>
    </span>
  );
}

export function StatusIconBox({ status, size = 'sm' }: { status: HalalStatus; size?: 'sm' | 'lg' }) {
  const colors: Record<HalalStatus, string> = {
    Halal: 'bg-[#DDF8EB] text-[#0A8A54]',
    Mushbooh: 'bg-[#FEF0D7] text-[#B4690E]',
    Haram: 'bg-[#FDE4E4] text-[#D92D20]',
    Unknown: 'bg-[#ECEAE6] text-[#5C5750]',
  };
  const dim = size === 'lg' ? 'w-20 h-20 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const iconDim = size === 'lg' ? 'w-9 h-9' : 'w-5 h-5';

  return (
    <div className={`${dim} ${colors[status]} flex items-center justify-center shrink-0`}>
      {status === 'Halal' && <HalalStarSvg className={iconDim} />}
      {status === 'Mushbooh' && (
        <svg viewBox="0 0 24 24" fill="none" className={iconDim} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M9.6 9C9.6 7.7 10.7 6.8 12 6.8C13.3 6.8 14.4 7.7 14.4 9C14.4 10.1 13.5 10.8 12.7 11.3C12.2 11.6 12 12.1 12 12.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
        </svg>
      )}
      {status === 'Haram' && (
        <svg viewBox="0 0 24 24" fill="none" className={iconDim} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M5.7 5.7L18.3 18.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      {status === 'Unknown' && (
        <svg viewBox="0 0 24 24" fill="none" className={iconDim} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M12 7.5V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}

export function BarcodeScanArt() {
  return (
    <svg viewBox="0 0 56 56" className="w-11 h-11" fill="none" aria-hidden="true">
      <rect x="13" y="10" width="30" height="36" rx="5" fill="#F2B84B" stroke="#8A5A12" strokeWidth="1.8" />
      <rect x="17" y="18" width="22" height="20" rx="2.5" fill="#FFFDF8" />
      <path d="M20 22V34M23.5 22V34M26 22V34M29.5 22V34M33 22V34M36 22V34" stroke="#2B2118" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 28H46" stroke="#0A8A54" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function IngredientsScanArt() {
  return (
    <svg viewBox="0 0 56 56" className="w-11 h-11" fill="none" aria-hidden="true">
      <rect x="12" y="10" width="28" height="36" rx="5" fill="#D9483B" stroke="#7F1D1D" strokeWidth="1.8" />
      <rect x="16" y="16" width="20" height="24" rx="2" fill="#FFFDF8" />
      <path d="M19 21H27M19 26H31M19 31H28M19 35H25" stroke="#5C5248" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="34" cy="31" r="8" fill="#E6FAF0" stroke="#0A8A54" strokeWidth="2.2" />
      <path d="M40 37L46 43" stroke="#0A8A54" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 31L33.2 33.2L37.5 28.8" stroke="#0A8A54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TypeBarcodeArt() {
  return (
    <svg viewBox="0 0 56 56" className="w-11 h-11" fill="none" aria-hidden="true">
      <path d="M14 13V19M17 13V19M21 13V19M24 13V19M28 13V19" stroke="#2B2118" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="9" y="21" width="36" height="14" rx="5" fill="#E6FAF0" stroke="#0A8A54" strokeWidth="2.2" />
      <text x="15" y="31.5" fill="#1A1613" fontSize="11" fontWeight="700" fontFamily="monospace">123|</text>
      <path d="M34 33C34 31.3 35.3 30 37 30C38.7 30 40 31.3 40 33V41C40 43.2 38.2 45 36 45H32.5C30.8 45 29.5 43.7 29.5 42V38.5C29.5 37.4 30.4 36.5 31.5 36.5H34V33Z" fill="#E0A57C" stroke="#7C4A2A" strokeWidth="1.6" />
    </svg>
  );
}

export function PrayerMatArt() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
      <rect x="13" y="8" width="22" height="32" rx="3" fill="#0FA968" stroke="#1E293B" strokeWidth="2" />
      <path d="M18 35V22C18 18 24 14 24 14C24 14 30 18 30 22V35H18Z" fill="#5CE1A8" stroke="#1E293B" strokeWidth="1.6" />
      <path d="M16 40V43M20 40V43M24 40V43M28 40V43M32 40V43M16 5V8M20 5V8M24 5V8M28 5V8M32 5V8" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function QiblaCompassArt() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="16" stroke="#1E3A5F" strokeWidth="2.2" fill="#F8FAFC" />
      <path d="M24 10L26.5 14H21.5L24 10Z" fill="#DC2626" />
      <polygon points="24,17 31,21 31,30 24,34 17,30 17,21" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
      <path d="M17 23L24 26.5L31 23" stroke="#EAB308" strokeWidth="2" />
    </svg>
  );
}

export function TasbihHandArt() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
      <path d="M8 22C8 19 11 16 16 16H27C29 16 30 17.5 29 19.5L24 24H15L8 29V22Z" fill="#F4C2A1" stroke="#1E293B" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="32" cy="18" r="2.2" fill="#1E3A5F" />
      <circle cx="36" cy="22" r="2.2" fill="#1E3A5F" />
      <circle cx="36" cy="28" r="2.2" fill="#1E3A5F" />
      <circle cx="32" cy="32" r="2.2" fill="#1E3A5F" />
      <circle cx="28" cy="28" r="2.2" fill="#1E3A5F" />
      <path d="M32 34.5V39M30 39H34" stroke="#1E3A5F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IslamicCalendarArt() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
      <rect x="9" y="11" width="30" height="28" rx="5" fill="#FFFFFF" stroke="#1E3A5F" strokeWidth="2.2" />
      <path d="M9 17C9 13.7 11.7 11 15 11H33C36.3 11 39 13.7 39 17V19H9V17Z" fill="#2563EB" />
      <path d="M17 8V13M31 8V13" stroke="#EAB308" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M26.5 32.5C22.4 32.5 19.5 29.6 19.5 26C19.5 22.8 21.8 20.2 25 19.7C23.4 21.1 22.8 23.4 23.8 25.5C24.8 27.6 27.2 28.6 29.5 28C28.8 30.7 27.9 32.5 26.5 32.5Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.2" />
    </svg>
  );
}

export function AllahNamesArt() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
      <path
        d="M24 7L29 10.5L35 10.5L37 16L41 20.5L39 26.5L40.5 32.5L35 35.5L31.5 40.5L25.5 39.5L20 41L16 36.5L10 34.5L11 28.5L7.5 23.5L11 18.5L11.5 12.5L17.5 11L24 7Z"
        fill="#334155"
      />
      <text x="24" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" className="font-arabic">
        الله
      </text>
    </svg>
  );
}

export function DuaHandsArt() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
      <path d="M12 16C12 14.8 13.5 14.8 13.5 16V24H15V13.5C15 12.3 16.8 12.3 16.8 13.5V24H18.3V14.5C18.3 13.3 20 13.3 20 14.5V24H21.5V17.5C21.5 16.3 23 16.3 23 17.5V30C23 33.5 20.5 36 17.5 36C14.2 36 12 33.5 12 30V16Z" fill="#F4C2A1" stroke="#1E3A5F" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M36 16C36 14.8 34.5 14.8 34.5 16V24H33V13.5C33 12.3 31.2 12.3 31.2 13.5V24H29.7V14.5C29.7 13.3 28 13.3 28 14.5V24H26.5V17.5C26.5 16.3 25 16.3 25 17.5V30C25 33.5 27.5 36 30.5 36C33.8 36 36 33.5 36 30V16Z" fill="#F4C2A1" stroke="#1E3A5F" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function EmptyBasketArt() {
  return (
    <svg viewBox="0 0 180 150" className="w-40 h-36 mx-auto" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="scrollGrad" x1="65" y1="15" x2="145" y2="125" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5EBDD" />
          <stop offset="1" stopColor="#DFCEB7" />
        </linearGradient>
        <linearGradient id="basketGrad" x1="30" y1="80" x2="105" y2="132" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E6D2B5" />
          <stop offset="1" stopColor="#C1A17C" />
        </linearGradient>
      </defs>
      <rect x="70" y="18" width="76" height="106" rx="14" fill="url(#scrollGrad)" />
      <rect x="86" y="38" width="44" height="7" rx="3.5" fill="#4B3423" />
      <rect x="86" y="55" width="44" height="7" rx="3.5" fill="#4B3423" />
      <rect x="86" y="72" width="44" height="7" rx="3.5" fill="#4B3423" />
      <rect x="86" y="89" width="32" height="7" rx="3.5" fill="#4B3423" />
      <path d="M36 90H108L100 128C99 132 95.5 135 91.5 135H52.5C48.5 135 45 132 44 128L36 90Z" fill="url(#basketGrad)" />
      <path d="M52 90L40 73M92 90L104 73" stroke="#9B7750" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="54" cy="91" r="4" fill="#5D3E25" />
      <circle cx="90" cy="91" r="4" fill="#5D3E25" />
      <rect x="52" y="103" width="10" height="8" rx="3" fill="#A9855F" />
      <rect x="67" y="103" width="10" height="8" rx="3" fill="#A9855F" />
      <rect x="82" y="103" width="10" height="8" rx="3" fill="#A9855F" />
      <rect x="55" y="116" width="10" height="8" rx="3" fill="#A9855F" />
      <rect x="70" y="116" width="10" height="8" rx="3" fill="#A9855F" />
      <rect x="83" y="116" width="8" height="8" rx="3" fill="#A9855F" />
    </svg>
  );
}

export function SavedBookmarkArt() {
  return (
    <svg viewBox="0 0 120 120" className="w-28 h-28 mx-auto" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="coinBrown" cx="40%" cy="30%" r="70%">
          <stop stopColor="#85583A" />
          <stop offset="1" stopColor="#462B1A" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="48" fill="url(#coinBrown)" />
      <path d="M44 35C44 32 46.5 30 49.5 30H70.5C73.5 30 76 32 76 35V87L60 76L44 87V35Z" fill="#F8EBD7" />
      <path d="M60 44L63 51L70.5 51.8L64.8 56.7L66.5 64L60 60L53.5 64L55.2 56.7L49.5 51.8L57 51L60 44Z" fill="#D5A072" />
    </svg>
  );
}

export function BrassLanternArt() {
  return (
    <svg viewBox="0 0 88 124" className="w-20 h-28 shrink-0 drop-shadow-md" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="lanternGlow" cx="50%" cy="55%" r="50%">
          <stop stopColor="#FFF7D6" />
          <stop offset="0.5" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#B45309" stopOpacity="0.2" />
        </radialGradient>
      </defs>
      <circle cx="44" cy="70" r="30" fill="url(#lanternGlow)" opacity="0.55" />
      <path d="M44 4V16" stroke="#78502C" strokeWidth="3" strokeLinecap="round" />
      <circle cx="44" cy="18" r="4" stroke="#9A6B3E" strokeWidth="2.5" />
      <path d="M24 40C24 28 36 22 44 19C52 22 64 28 64 40H24Z" fill="#A67443" stroke="#5B3B1E" strokeWidth="2" />
      <rect x="22" y="40" width="44" height="5" rx="2.5" fill="#7D5229" />
      <path d="M26 45H62L58 95H30L26 45Z" fill="#F59E0B" fillOpacity="0.28" stroke="#7D5229" strokeWidth="2.4" />
      <path d="M35 45L36 95M53 45L52 95" stroke="#7D5229" strokeWidth="1.8" />
      <path d="M44 54C47 61 50 67 44 77C38 67 41 61 44 54Z" fill="#FEF08A" />
      <rect x="24" y="95" width="40" height="6" rx="3" fill="#7D5229" />
      <path d="M32 101L44 114L56 101H32Z" fill="#9A6B3E" stroke="#5B3B1E" strokeWidth="1.8" />
    </svg>
  );
}

export function MosqueSilhouetteArt({ className = 'w-44 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 80" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 80V44H18V32L15 24L12 32V44M26 80V54C26 44 36 38 46 38C56 38 66 44 66 54V80M82 80V34H88V22L85 12L82 22V34M94 80V48C94 34 108 24 122 24C136 24 150 34 150 48V80M156 80V34H162V22L159 12L156 22V34M172 80V54C172 44 182 38 192 38C202 38 212 44 212 54V80M222 80V44H228V32L225 24L222 32V44" />
      <circle cx="122" cy="14" r="3" />
      <rect x="121" y="16" width="2" height="8" />
    </svg>
  );
}
