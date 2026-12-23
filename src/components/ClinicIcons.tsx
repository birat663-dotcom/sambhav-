import React from 'react';

/**
 * Village plant clinic clipboard clasp decoration at the top of prescription cards
 */
export const ClipboardClasp: React.FC<{ title?: string }> = ({ title }) => (
  <div className="relative flex flex-col items-center">
    <div className="z-10 -mb-3 flex h-7 w-28 items-center justify-center rounded-t-xl rounded-b-md border border-[#5A3D26] bg-[#7B5130] shadow-sm">
      <div className="h-2.5 w-14 rounded-full border border-[#472E1B] bg-[#D9CCB7]" />
    </div>
    <div className="w-full rounded-t-2xl border-t-4 border-[#7B5130] bg-[#ECF3E8] px-4 pt-5 pb-3 text-center">
      {title && <p className="text-sm font-bold tracking-wide text-[#184E27]">{title}</p>}
    </div>
  </div>
);

/**
 * Original small botanical SVG icons for guided check-up picture buttons
 */
export const CheckupPicture: React.FC<{ kind: string }> = ({ kind }) => {
  switch (kind) {
    case 'leaf':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path d="M12 48 C12 24, 28 12, 52 12 C52 36, 36 52, 12 48 Z" fill="#216835" />
          <path d="M14 46 Q32 32 48 16" stroke="#F6F3E8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="34" cy="24" r="3" fill="#B45309" />
          <circle cx="26" cy="36" r="2.5" fill="#78350F" />
        </svg>
      );
    case 'stem':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="28" y="10" width="8" height="44" rx="4" fill="#2D7A43" />
          <path d="M28 28 C16 24, 14 14, 24 14 C28 18, 28 24, 28 28 Z" fill="#216835" />
          <path d="M36 38 C48 34, 50 24, 40 24 C36 28, 36 34, 36 38 Z" fill="#216835" />
          <rect x="27" y="34" width="10" height="6" rx="2" fill="#9A3412" />
        </svg>
      );
    case 'fruit':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle cx="32" cy="36" r="18" fill="#B91C1C" />
          <path d="M32 18 L28 10 M32 18 L36 10 M32 18 C24 18, 22 22, 32 21 C42 22, 40 18, 32 18 Z" stroke="#184E27" strokeWidth="3" fill="#216835" strokeLinecap="round" />
          <circle cx="25" cy="34" r="3.5" fill="#78350F" />
        </svg>
      );
    case 'root':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="8" y="24" width="48" height="6" rx="3" fill="#7B5130" />
          <path d="M32 8 L32 24" stroke="#216835" strokeWidth="5" strokeLinecap="round" />
          <path d="M32 24 C28 38, 20 44, 16 54 M32 24 L32 54 M32 24 C36 38, 44 44, 48 54" stroke="#A67C52" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle cx="32" cy="20" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="20" cy="30" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="44" cy="30" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="25" cy="42" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="39" cy="42" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="7" fill="#7B5130" />
        </svg>
      );
    case 'few_plants':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="10" y="14" width="44" height="36" rx="8" fill="#ECF3E8" stroke="#CBBFA6" strokeWidth="2" />
          <circle cx="22" cy="26" r="5" fill="#9A3412" />
          <circle cx="42" cy="26" r="5" fill="#216835" />
          <circle cx="22" cy="40" r="5" fill="#216835" />
          <circle cx="42" cy="40" r="5" fill="#216835" />
        </svg>
      );
    case 'small_patch':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="10" y="14" width="44" height="36" rx="8" fill="#ECF3E8" stroke="#CBBFA6" strokeWidth="2" />
          <circle cx="22" cy="26" r="5" fill="#9A3412" />
          <circle cx="34" cy="26" r="5" fill="#9A3412" />
          <circle cx="44" cy="26" r="5" fill="#216835" />
          <circle cx="22" cy="40" r="5" fill="#216835" />
          <circle cx="34" cy="40" r="5" fill="#216835" />
          <circle cx="44" cy="40" r="5" fill="#216835" />
        </svg>
      );
    case 'half_field':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="10" y="14" width="44" height="36" rx="8" fill="#ECF3E8" stroke="#CBBFA6" strokeWidth="2" />
          <path d="M18 14 H32 V50 H18 C13 50 10 47 10 42 V22 C10 17 13 14 18 14 Z" fill="#FDE68A" />
          <circle cx="21" cy="26" r="4.5" fill="#9A3412" />
          <circle cx="21" cy="40" r="4.5" fill="#9A3412" />
          <circle cx="43" cy="26" r="4.5" fill="#216835" />
          <circle cx="43" cy="40" r="4.5" fill="#216835" />
        </svg>
      );
    case 'most_field':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="10" y="14" width="44" height="36" rx="8" fill="#FEE2E2" stroke="#B42318" strokeWidth="2" />
          <circle cx="22" cy="26" r="5" fill="#B42318" />
          <circle cx="34" cy="26" r="5" fill="#B42318" />
          <circle cx="44" cy="26" r="5" fill="#B42318" />
          <circle cx="22" cy="40" r="5" fill="#B42318" />
          <circle cx="34" cy="40" r="5" fill="#B42318" />
          <circle cx="44" cy="40" r="5" fill="#216835" />
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path d="M18 34 H46 C51 34 54 30 54 25 C54 20 50 17 45 17 C43 11 38 8 32 8 C25 8 19 13 18 19 C13 19 10 23 10 27 C10 31 13 34 18 34 Z" fill="#64748B" />
          <line x1="22" y1="40" x2="18" y2="50" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="40" x2="30" y2="50" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="46" y1="40" x2="42" y2="50" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="#F59E0B" />
          <path d="M32 8 V14 M32 50 V56 M8 32 H14 M50 32 H56 M15 15 L19 19 M45 45 L49 49 M49 15 L45 19 M19 45 L15 49" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'fog':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <line x1="12" y1="22" x2="48" y2="22" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
          <line x1="16" y1="34" x2="54" y2="34" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
          <line x1="10" y1="46" x2="44" y2="46" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'spray_natural':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path d="M18 28 C18 46, 46 46, 46 28 Z" fill="#7B5130" />
          <ellipse cx="32" cy="28" rx="14" ry="5" fill="#A67C52" />
          <path d="M26 24 C22 14, 34 10, 42 12 C40 20, 32 24, 26 24 Z" fill="#216835" />
          <rect x="20" y="44" width="24" height="5" rx="2" fill="#5A3D26" />
        </svg>
      );
    case 'spray_chem':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <rect x="22" y="20" width="20" height="32" rx="4" fill="#FDE68A" stroke="#9A3412" strokeWidth="2.5" />
          <rect x="26" y="12" width="12" height="8" rx="2" fill="#9A3412" />
          <line x1="26" y1="32" x2="38" y2="32" stroke="#9A3412" strokeWidth="2.5" />
          <line x1="26" y1="38" x2="35" y2="38" stroke="#9A3412" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#EFE6D8" stroke="#CBBFA6" strokeWidth="2" />
          <path d="M26 24 C26 18, 38 18, 38 25 C38 30, 32 31, 32 36" stroke="#7A4B2A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="43" r="2.5" fill="#7A4B2A" />
        </svg>
      );
  }
};
