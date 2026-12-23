import React, { useState } from 'react';

interface CropImageProps {
  src?: string;
  alt: string;
  illustrationKey: 'tomato' | 'rice' | 'maize' | 'potato' | 'cauliflower' | 'chili' | 'jholmal' | 'neem' | 'garlic_chili' | 'ash_urine';
  className?: string;
}

export const BotanicalSVG: React.FC<{ kind: CropImageProps['illustrationKey'] }> = ({ kind }) => {
  switch (kind) {
    case 'cauliflower':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#EBF2E8]">
          <svg viewBox="0 0 200 150" className="h-full w-full max-w-[220px]" aria-hidden="true">
            <path d="M52 108 C35 80, 48 45, 78 52 C68 74, 72 95, 86 116 Z" fill="#2D7541" />
            <path d="M148 108 C165 80, 152 45, 122 52 C132 74, 128 95, 114 116 Z" fill="#236B38" />
            <path d="M72 118 C64 98, 70 76, 100 72 C130 76, 136 98, 128 118 Z" fill="#3B8A4E" />
            <circle cx="80" cy="68" r="22" fill="#FBF8F0" stroke="#DDD6C5" strokeWidth="2" />
            <circle cx="120" cy="68" r="22" fill="#FBF8F0" stroke="#DDD6C5" strokeWidth="2" />
            <circle cx="100" cy="54" r="25" fill="#FFFFFF" stroke="#DDD6C5" strokeWidth="2" />
            <circle cx="100" cy="76" r="21" fill="#F6F2E7" />
            <path d="M84 126 Q100 134 116 126" stroke="#7A4B2A" strokeWidth="6" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      );
    case 'chili':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#F4ECE6]">
          <svg viewBox="0 0 200 150" className="h-full w-full max-w-[220px]" aria-hidden="true">
            <ellipse cx="100" cy="126" rx="54" ry="10" fill="#E3D4C5" />
            <path d="M86 42 C72 56, 62 92, 82 116 C86 121, 94 118, 92 111 C84 89, 92 64, 101 46 Z" fill="#B91C1C" />
            <path d="M114 48 C126 62, 136 94, 118 116 C114 121, 106 118, 109 111 C116 90, 108 66, 100 50 Z" fill="#236B38" />
            <path d="M98 46 Q99 30 107 24" stroke="#1B542C" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M83 45 C74 36, 56 38, 48 48 C62 54, 74 52, 83 45 Z" fill="#2E7D44" />
            <path d="M114 46 C124 36, 142 38, 150 48 C136 54, 124 52, 114 46 Z" fill="#236B38" />
          </svg>
        </div>
      );
    case 'neem':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#E9F2E4]">
          <svg viewBox="0 0 200 150" className="h-full w-full max-w-[220px]" aria-hidden="true">
            <path d="M40 120 Q100 76 158 32" stroke="#5A422B" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M72 95 C52 78, 46 58, 66 52 C74 68, 76 80, 72 95 Z" fill="#236B38" />
            <path d="M98 76 C78 58, 72 38, 92 32 C100 48, 102 62, 98 76 Z" fill="#2E7D44" />
            <path d="M124 56 C108 38, 106 20, 126 18 C132 32, 130 44, 124 56 Z" fill="#3B8A4E" />
            <path d="M82 90 C102 88, 122 98, 114 114 C98 112, 88 102, 82 90 Z" fill="#2E7D44" />
            <path d="M108 70 C128 68, 148 78, 140 94 C124 92, 114 82, 108 70 Z" fill="#236B38" />
            <circle cx="156" cy="96" r="14" fill="#D9ECFF" stroke="#236B38" strokeWidth="2" />
            <path d="M156 76 Q168 90 156 108 Q144 90 156 76 Z" fill="#2E7D44" />
          </svg>
        </div>
      );
    case 'garlic_chili':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#F4ECE1]">
          <svg viewBox="0 0 200 150" className="h-full w-full max-w-[220px]" aria-hidden="true">
            <ellipse cx="100" cy="122" rx="64" ry="12" fill="#E3D4C1" />
            <path d="M72 114 C50 112, 46 80, 66 72 C70 64, 70 50, 74 44 C78 50, 78 64, 82 72 C102 80, 98 112, 72 114 Z" fill="#FAF5EA" stroke="#CBBFA8" strokeWidth="2" />
            <path d="M74 72 C66 86, 66 102, 72 112" stroke="#D8CEBC" strokeWidth="2" fill="none" />
            <path d="M112 62 C136 52, 158 70, 146 102 C142 112, 134 114, 130 104 C136 86, 124 74, 110 74 Z" fill="#B91C1C" />
            <path d="M110 66 Q102 58 96 60" stroke="#236B38" strokeWidth="5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      );
    case 'ash_urine':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#EFEBE3]">
          <svg viewBox="0 0 200 150" className="h-full w-full max-w-[220px]" aria-hidden="true">
            <ellipse cx="100" cy="122" rx="62" ry="12" fill="#DDD5C7" />
            <path d="M56 76 C56 112, 144 112, 144 76 Z" fill="#7A4B2A" />
            <ellipse cx="100" cy="76" rx="44" ry="12" fill="#9E6A43" />
            <ellipse cx="100" cy="76" rx="36" ry="8" fill="#B7B2A8" />
            <path d="M84 72 Q100 56 116 72" fill="#9C978E" />
            <path d="M142 54 Q158 32 164 56 Q158 68 142 54 Z" fill="#236B38" />
            <line x1="88" y1="62" x2="122" y2="28" stroke="#5A422B" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#EBF2E8]">
          <svg viewBox="0 0 200 150" className="h-full w-full max-w-[220px]" aria-hidden="true">
            <path d="M62 118 C62 66, 98 34, 146 32 C144 82, 112 118, 62 118 Z" fill="#236B38" />
            <path d="M66 114 Q102 80 132 46" stroke="#F7F5EE" strokeWidth="4" fill="none" strokeLinecap="round" />
          </svg>
        </div>
      );
  }
};

export const CropImage: React.FC<CropImageProps> = ({ src, alt, illustrationKey, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <BotanicalSVG kind={illustrationKey} />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#E9EFE5] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
};
