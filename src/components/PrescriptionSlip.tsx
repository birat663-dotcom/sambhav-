import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MessageCircle,
  Share2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Lang, MISSING_INFO_TEXT, NATURAL_RECIPES, PLANTS } from '../data/farmData';
import { DiagnosisResult, PageId } from '../utils/types';
import { ClipboardClasp } from './ClinicIcons';
import { SourceLine } from './SharedUI';

interface PrescriptionSlipProps {
  lang: Lang;
  diag: DiagnosisResult;
  onReadAloud: (text: string) => void;
  onOpenChat: (diag: DiagnosisResult) => void;
  onOpenFollowUp: (diag: DiagnosisResult) => void;
  onNavigate: (page: PageId) => void;
}

export const PrescriptionSlip: React.FC<PrescriptionSlipProps> = ({
  lang,
  diag,
  onReadAloud,
  onOpenChat,
  onOpenFollowUp,
  onNavigate,
}) => {
  const [notice, setNotice] = useState('');

  const allAllowedPesticides = PLANTS.flatMap((p) =>
    p.allowedPesticides.map((a) => ({ ...a, cropName: p.name[lang] }))
  );
  const matchedRecipes = NATURAL_RECIPES.filter((r) => diag.naturalRecipeIds.includes(r.id));
  const matchedPesticides = allAllowedPesticides.filter((a) =>
    diag.allowedPesticideIds.includes(a.id)
  );

  const severityLabel = () => {
    if (diag.severity === 'mild') return lang === 'ne' ? 'सामान्य' : 'Mild';
    if (diag.severity === 'moderate') return lang === 'ne' ? 'मध्यम' : 'Moderate';
    if (diag.severity === 'severe') return lang === 'ne' ? 'गम्भीर' : 'Severe';
    return lang === 'ne' ? 'अस्पष्ट' : 'Unclear';
  };

  const isUnsure = Boolean(diag.unsure);
  const agreed = diag.checkerAgreed ?? !isUnsure;

  const statusLabel = () => {
    if (isUnsure) return lang === 'ne' ? 'पक्का भएन' : 'Not certain';
    if (diag.confidence === 'high' && agreed) {
      return lang === 'ne' ? 'रुजु भएको (पक्का देखिएको)' : 'Verified agreement';
    }
    return lang === 'ne' ? 'रुजु भएको (मध्यम अनुमान)' : 'Checked (moderate)';
  };

  const buildPlainText = () => {
    const lines = [
      '=== गाउँको बिरुवा क्लिनिक · जाँचको नतिजा ===',
      `मिति: ${diag.dateLabel}`,
      `बाली: ${diag.cropName} | स्थिति: ${statusLabel()} | अवस्था: ${severityLabel()}`,
      '३-चरण जाँच: जाँच → रुजु → सरल भाषा',
      '',
      `के भयो: ${diag.whatHappened || diag.problemName}`,
    ];
    if (diag.checkerNote) {
      lines.push(`रुजु नोट: ${diag.checkerNote}`);
    }
    if (diag.likelyProblems && diag.likelyProblems.length > 0) {
      lines.push(
        '',
        'सम्भावित २ समस्या (देखिएका कारण):',
        ...diag.likelyProblems
          .slice(0, 2)
          .map((lp, i) => `  ${i + 1}. ${lp.problemName} — ${lp.reasons.join(', ')}`)
      );
    }
    lines.push(
      '',
      'अब के गर्ने:',
      ...diag.doToday.map((d, i) => `  ${i + 1}. ${d}`),
      '',
      'के नगर्ने:',
      ...diag.doNotDo.map((d, i) => `  ${i + 1}. ${d}`)
    );
    if (!isUnsure && matchedRecipes.length > 0) {
      lines.push(
        '',
        `घरेलु उपाय: ${matchedRecipes.map((r) => r.title[lang]).join(', ')}`
      );
    }
    if (isUnsure) {
      lines.push(
        '',
        'पक्का नभएकोले रासायनिक विषादी सिफारिस गरिएको छैन। अर्को सफा फोटो खिच्नुहोस् वा कृषि प्राविधिकलाई देखाउनुहोस्।'
      );
    } else if (matchedPesticides.length > 0) {
      lines.push(
        '',
        'अधिकृत रासायनिक/जैविक विकल्प (नमुना, प्रमाणित छैन):',
        ...matchedPesticides.map(
          (p) => `  - ${p.name[lang]} | मात्रा: ${p.dosePerLiter} | पर्खने दिन: ${p.waitingPeriodDays}`
        )
      );
    }
    lines.push(
      '',
      'चेतावनी: पानी परेको वा चर्को घाममा विषादी नछर्नुहोस्। विषादी विष लागेमा तुरुन्त नजिकको अस्पताल जानुहोस्।'
    );
    return lines.join('\n');
  };

  const handleShare = async () => {
    const text = buildPlainText();
    try {
      if (navigator.share) {
        await navigator.share({ title: `${diag.cropName} — ${diag.problemName}`, text });
        return;
      }
    } catch {
      // fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
      setNotice(
        lang === 'ne'
          ? 'जाँचको विवरण कपी भयो — कृषि प्राविधिकलाई देखाउनुहोस् वा पठाउनुहोस्।'
          : 'Check-up summary copied — share it with a technician.'
      );
    } catch {
      setNotice(lang === 'ne' ? 'कपी गर्न सकिएन।' : 'Could not copy.');
    }
  };

  const readScript =
    lang === 'ne'
      ? `${diag.cropName}। के भयो: ${diag.whatHappened || diag.problemName}। अब के गर्ने: ${diag.doToday.join('। ')}। के नगर्ने: ${diag.doNotDo.join('। ')}`
      : `${diag.cropName}. What happened: ${diag.whatHappened || diag.problemName}. What to do: ${diag.doToday.join('. ')}. What not to do: ${diag.doNotDo.join('. ')}`;

  return (
    <article className="overflow-hidden rounded-2xl clinic-slip">
      <ClipboardClasp
        title={lang === 'ne' ? 'बिरुवा जाँचको नतिजा र सल्लाह' : 'Plant Check-up Result & Guidance'}
      />

      <div className="space-y-5 p-5 sm:p-6">
        {/* Result Summary Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-[#CBBFA6] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#7A4B2A] tabular-nums">{diag.dateLabel}</p>
            <h2 className={`mt-1 text-2xl font-bold ${isUnsure ? 'text-[#9A3412]' : 'text-[#261E16]'}`}>
              {isUnsure ? (lang === 'ne' ? 'पक्का भएन' : 'Not certain') : diag.problemName}
            </h2>
            <p className="mt-0.5 text-sm text-[#5A4D40] tabular-nums">
              {diag.cropName}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className={`font-semibold ${isUnsure ? 'text-[#9A3412]' : 'text-[#184E27]'}`}>
                {statusLabel()}
              </span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-semibold text-[#7A4B2A]">{severityLabel()}</span>
            </p>
            <p className="mt-1 text-xs font-semibold text-[#5A4D40]">
              {lang === 'ne'
                ? '३-चरण जाँच: जाँच → रुजु → सरल भाषा'
                : '3-step check: Diagnose → Check → Simple Nepali'}
            </p>
            {diag.checkerNote && (
              <p className={`mt-1.5 text-xs font-medium ${isUnsure ? 'text-[#9A3412]' : 'text-[#184E27]'}`}>
                {diag.checkerNote}
              </p>
            )}
          </div>

          {diag.photoDataUrl && (
            <img
              src={diag.photoDataUrl}
              alt={diag.cropName}
              className="h-20 w-20 rounded-xl border border-[#CBBFA6] object-cover"
            />
          )}
        </div>

        {/* Top 2 Likely Problems with visible reasons (from जाँच AI) */}
        {diag.likelyProblems && diag.likelyProblems.length > 0 && (
          <section className="rounded-xl border border-[#DCD5C0] bg-white/80 p-3.5 space-y-2">
            <h3 className="text-xs font-bold text-[#7A4B2A]">
              {lang === 'ne'
                ? 'जाँच AI ले देखेका मुख्य सम्भावना र कारण'
                : 'Top 2 Likely Possibilities & Visible Reasons'}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {diag.likelyProblems.slice(0, 2).map((lp, idx) => (
                <div key={`${lp.problemName}-${idx}`} className="rounded-lg bg-[#F6F3E8] p-2.5">
                  <p className="text-sm font-bold text-[#261E16]">
                    {idx + 1}. {lp.problemName}
                  </p>
                  {lp.reasons.length > 0 && (
                    <ul className="mt-1 list-disc pl-4 text-xs text-[#463A30] space-y-0.5">
                      {lp.reasons.slice(0, 3).map((r, rIdx) => (
                        <li key={rIdx}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 1. के भयो */}
        <section>
          <h3 className="text-sm font-bold text-[#184E27]">
            {lang === 'ne' ? '१. के भयो' : '1. What Happened'}
          </h3>
          <p className="mt-1 text-base font-medium text-[#261E16]">
            {diag.whatHappened || diag.problemName}
          </p>
        </section>

        {/* 2. अब के गर्ने */}
        <section className="rounded-xl bg-[#ECF3E8] p-4">
          <h3 className="text-sm font-bold text-[#184E27]">
            {lang === 'ne' ? '२. अब के गर्ने (आजै)' : '2. What To Do Today'}
          </h3>
          <ul className="mt-2 space-y-2">
            {diag.doToday.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5 text-base text-[#261E16]">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#216835]" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. के नगर्ने */}
        <section className="rounded-xl border border-[#9A3412]/25 bg-[#FFF4EE] p-4">
          <h3 className="text-sm font-bold text-[#9A3412]">
            {lang === 'ne' ? '३. के नगर्ने (सावधानी)' : '3. What NOT To Do'}
          </h3>
          <ul className="mt-2 space-y-1.5">
            {diag.doNotDo.map((rule, i) => (
              <li key={i} className="flex items-start gap-2.5 text-base text-[#7C2D12]">
                <XCircle className="mt-1 h-5 w-5 shrink-0 text-[#9A3412]" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Natural Option + Cost */}
        {!isUnsure && matchedRecipes.length > 0 && (
          <section className="border-t border-dashed border-[#CBBFA6] pt-4">
            <h3 className="text-sm font-bold text-[#184E27]">
              {lang === 'ne' ? 'घरेलु उपाय (पहिले यो अपनाउनुहोस्)' : 'Natural Option (Try First)'}
            </h3>
            {matchedRecipes.map((r) => (
              <div key={r.id} className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#261E16]">{r.title[lang]}</p>
                  <p className="text-sm text-[#5A4D40] tabular-nums">{r.dilution[lang]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('recipes')}
                  className="min-h-[40px] rounded-lg bg-[#216835] px-3 text-sm font-semibold text-white"
                >
                  {lang === 'ne' ? 'बनाउने विधि' : 'Recipe'}
                </button>
              </div>
            ))}
          </section>
        )}

        {/* Allowed Chemical Option + Cost (strictly from farmData.ts, hidden when unsure) */}
        <section className="border-t border-dashed border-[#CBBFA6] pt-4">
          <h3 className="text-sm font-bold text-[#7A4B2A]">
            {lang === 'ne'
              ? 'अधिकृत विषादी विकल्प (अन्तिम विकल्प — डेटा फाइलबाट मात्र)'
              : 'Allowed Option (Last Resort — From App Data Only)'}
          </h3>
          {isUnsure ? (
            <div className="mt-2 rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] p-3.5 text-sm font-semibold text-[#78350F]">
              {lang === 'ne'
                ? 'पक्का नभएकोले रासायनिक विषादी दिइएको छैन। कृपया अर्को सफा फोटो खिच्नुहोस् वा कृषि प्राविधिकलाई देखाउनुहोस्।'
                : 'No chemical pesticide is recommended because the check is uncertain. Please take a clearer photo or consult an agricultural technician.'}
            </div>
          ) : matchedPesticides.length > 0 ? (
            <div className="mt-2 space-y-2">
              {matchedPesticides.map((p) => (
                <div key={p.id}>
                  <p className="font-bold text-[#261E16]">{p.name[lang]}</p>
                  <p className="text-sm text-[#463A30] tabular-nums">
                    {lang === 'ne'
                      ? `मात्रा: ${p.dosePerLiter} · पर्खने समय: ${p.waitingPeriodDays} दिन`
                      : `Dose: ${p.dosePerLiter} · Wait: ${p.waitingPeriodDays} days`}
                  </p>
                  <p className="text-xs text-[#5A4D40]">{p.safetyNote[lang]}</p>
                  <SourceLine meta={p} lang={lang} className="mt-0.5" />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-[#5A4D40]">{diag.missingInfoNote || MISSING_INFO_TEXT[lang]}</p>
          )}
        </section>

        <p className="text-xs text-[#5A4D40]">{diag.sourceNote}</p>

        {/* Simple Action Buttons */}
        <div className="space-y-2.5 border-t border-[#DCD5C0] pt-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onReadAloud(readScript)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#216835]/30 bg-[#ECF3E8] px-3 text-sm font-bold text-[#184E27]"
            >
              <Volume2 className="h-4 w-4" />
              <span>{lang === 'ne' ? 'सुन्नुहोस्' : 'Listen'}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#7B5130]/30 bg-[#EFE6D8] px-3 text-sm font-bold text-[#5A3D26]"
            >
              <Share2 className="h-4 w-4" />
              <span>{lang === 'ne' ? 'पठाउनुहोस्' : 'Share'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onOpenChat(diag)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{lang === 'ne' ? 'प्रश्न सोध्नुहोस्' : 'Ask Questions'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFollowUp(diag)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#7B5130] px-4 text-sm font-bold text-white"
            >
              <Camera className="h-4 w-4" />
              <span>{lang === 'ne' ? '३–७ दिन फलो-अप' : '3–7d Follow-up'}</span>
            </button>
          </div>

          {notice && <p className="text-sm font-semibold text-[#184E27]">{notice}</p>}
        </div>
      </div>
    </article>
  );
};
