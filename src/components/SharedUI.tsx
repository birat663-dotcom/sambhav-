import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, Download, Volume2, VolumeX } from 'lucide-react';
import { DataMeta, Lang } from '../data/farmData';
import { usePWAInstall } from '../hooks/usePWA';

/**
 * Unboxed, honest source and last-checked metadata line (zero pills!)
 */
export const SourceLine: React.FC<{ meta: DataMeta; lang: Lang; className?: string }> = ({
  meta,
  lang,
  className = '',
}) => (
  <p className={`text-xs text-[#5A4D40] leading-relaxed ${className}`}>
    <span>{meta.source[lang]}</span>
    <span className="mx-1.5" aria-hidden="true">·</span>
    <span className="tabular-nums">
      {lang === 'ne' ? `जाँच: ${meta.lastChecked}` : `Checked: ${meta.lastChecked}`}
    </span>
    {!meta.verified && (
      <>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span className="font-semibold text-[#8A4D16]">
          {lang === 'ne' ? 'प्रमाणित छैन' : 'not verified'}
        </span>
      </>
    )}
  </p>
);

/**
 * Accessible Read-Aloud button (🔊)
 */
export const ReadAloudButton: React.FC<{
  lang: Lang;
  isSpeaking: boolean;
  onClick: () => void;
  compact?: boolean;
}> = ({ lang, isSpeaking, onClick, compact = false }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={isSpeaking ? (lang === 'ne' ? 'पढ्न रोक्नुहोस्' : 'Stop reading') : lang === 'ne' ? 'पढेर सुनाउनुहोस्' : 'Read aloud'}
    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236B38] ${
      isSpeaking
        ? 'bg-[#7A4B2A] text-white'
        : 'bg-[#EDF3EA] text-[#1B542C] hover:bg-[#DFEBDA]'
    }`}
  >
    {isSpeaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
    {!compact && (
      <span>
        {isSpeaking
          ? lang === 'ne'
            ? 'रोक्नुहोस्'
            : 'Stop'
          : lang === 'ne'
          ? 'सुन्नुहोस्'
          : 'Listen'}
      </span>
    )}
  </button>
);

/**
 * Standard Page Header with optional back trigger and read-aloud button
 */
export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  lang: Lang;
  onBack?: () => void;
  isSpeaking: boolean;
  onReadAloud: () => void;
}> = ({ title, subtitle, lang, onBack, isSpeaking, onReadAloud }) => (
  <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[#E1DBC9] pb-4">
    <div className="flex min-w-0 items-start gap-2.5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label={lang === 'ne' ? 'पछाडि जानुहोस्' : 'Go back'}
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E1DBC9] bg-white text-[#261E16] hover:bg-[#EDF3EA]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-[#261E16] sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#5A4D40] sm:text-base">{subtitle}</p>}
      </div>
    </div>
    <ReadAloudButton lang={lang} isSpeaking={isSpeaking} onClick={onReadAloud} />
  </div>
);

/**
 * Urgent poisoning alert box (plain guidance, no phone number)
 */
export const PoisoningBanner: React.FC<{ lang: Lang; message?: string }> = ({ lang, message }) => (
  <div
    role="alert"
    className="rounded-2xl border border-[#DC2626]/40 bg-[#FEF2F2] p-4 text-[#7F1D1D]"
  >
    <div className="flex items-start gap-3">
      <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#B42318]" />
      <div className="min-w-0 flex-1">
        <p className="text-base font-bold text-[#991B1B]">
          {lang === 'ne' ? 'अत्यावश्यक सुरक्षा सूचना' : 'Urgent Safety Warning'}
        </p>
        <p className="mt-1 text-sm leading-relaxed sm:text-base">
          {message ||
            (lang === 'ne'
              ? 'विषादी खाएमा, आँखा वा छालामा लागेमा, वा रिङ्गटा लागेमा तुरुन्तै नजिकको अस्पताल वा स्वास्थ्य चौकी जानुहोस्। डाक्टरलाई देखाउन बट्टा/लेबल साथमा लैजानुहोस्।'
              : 'If pesticide was swallowed, touched eyes/skin, or caused dizziness, go to the nearest hospital or health post immediately with the bottle label.')}
        </p>
      </div>
    </div>
  </div>
);

/**
 * In-app PWA install prompt (handles Chromium/Android + iOS Safari)
 */
export const PWAInstallButton: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#236B38] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#1B542C]"
      >
        <Download className="h-4 w-4" />
        <span>{lang === 'ne' ? 'फोनमा एप राख्नुहोस्' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#236B38] bg-[#EDF3EA] px-4 py-2 text-sm font-semibold text-[#1B542C] whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>{lang === 'ne' ? 'फोनमा राख्नुहोस्' : 'Add to Home'}</span>
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-[#261E16] shadow-xl">
              <h3 className="text-lg font-bold">
                {lang === 'ne' ? 'iPhone मा एप राख्ने तरिका' : 'Install on iPhone / iPad'}
              </h3>
              <p className="mt-2 text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? '१. Safari को तल रहेको Share बटन थिच्नुहोस्। २. Add to Home Screen छान्नुहोस्।'
                  : '1. Tap the Share button in Safari. 2. Choose Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-xl bg-[#236B38] text-sm font-semibold text-white"
              >
                {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
