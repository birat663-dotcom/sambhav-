import React from 'react';
import { Clock, ShieldCheck } from 'lucide-react';
import { Lang, PLANTS, SAFE_SPRAYING_GUIDE } from '../data/farmData';
import { PageHeader, PoisoningBanner, SourceLine } from '../components/SharedUI';

interface SafetyPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

export const SafetyPage: React.FC<SafetyPageProps> = ({ lang, isSpeaking, onReadAloud }) => {
  const uniquePesticides = PLANTS.flatMap((p) =>
    p.allowedPesticides.map((a) => ({ ...a, crop: p.name[lang] }))
  );

  const readText =
    lang === 'ne'
      ? `सुरक्षित विषादी छर्ने गाइड। ${SAFE_SPRAYING_GUIDE.poisoningWarning.ne} ${SAFE_SPRAYING_GUIDE.steps
          .map((s) => s.ne)
          .join(' ')} ${SAFE_SPRAYING_GUIDE.waitingRules.ne}`
      : `Safe spraying guide. ${SAFE_SPRAYING_GUIDE.poisoningWarning.en} ${SAFE_SPRAYING_GUIDE.steps
          .map((s) => s.en)
          .join(' ')} ${SAFE_SPRAYING_GUIDE.waitingRules.en}`;

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'सुरक्षित विषादी छर्ने गाइड' : 'Safe Spraying Guide'}
        subtitle={
          lang === 'ne'
            ? 'स्वास्थ्य सुरक्षा, सावधानी र टिप्नु अघिको पर्खने समय'
            : 'Safety rules, protective gear, and waiting periods before harvest'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      <PoisoningBanner lang={lang} message={SAFE_SPRAYING_GUIDE.poisoningWarning[lang]} />

      <section className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#1B542C]">
          <ShieldCheck className="h-5 w-5" />
          <span>{lang === 'ne' ? '६ सुरक्षित नियमहरू' : '6 Safety Rules'}</span>
        </h2>
        <ol className="space-y-3">
          {SAFE_SPRAYING_GUIDE.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#236B38] text-sm font-bold text-white tabular-nums">
                {idx + 1}
              </span>
              <p className="pt-1 text-base text-[#261E16]">{step[lang]}</p>
            </li>
          ))}
        </ol>
        <SourceLine meta={SAFE_SPRAYING_GUIDE} lang={lang} className="pt-2" />
      </section>

      <section className="leaf-corner border border-[#E1DBC9] bg-[#EDF3EA] p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#1B542C]">
          <Clock className="h-5 w-5" />
          <span>{lang === 'ne' ? 'काट्नु/टिप्नु अघिको पर्खने समय (PHI)' : 'Waiting Period Before Harvest (PHI)'}</span>
        </h2>
        <p className="text-base text-[#261E16]">{SAFE_SPRAYING_GUIDE.waitingRules[lang]}</p>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-sm tabular-nums bg-white rounded-xl overflow-hidden">
            <thead>
              <tr className="border-b border-[#E1DBC9] bg-[#F7F5EE] text-[#5A4D40]">
                <th className="p-3 font-semibold">{lang === 'ne' ? 'बाली' : 'Crop'}</th>
                <th className="p-3 font-semibold">{lang === 'ne' ? 'अधिकृत विषादी' : 'Allowed Pesticide'}</th>
                <th className="p-3 font-semibold text-right">{lang === 'ne' ? 'पर्खने दिन' : 'Wait Days'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE8DA]">
              {uniquePesticides.map((item) => (
                <tr key={item.id}>
                  <td className="p-3 font-semibold text-[#261E16]">{item.crop}</td>
                  <td className="p-3 text-[#463A30]">{item.name[lang]}</td>
                  <td className="p-3 text-right font-bold text-[#7A4B2A]">
                    {item.waitingPeriodDays} {lang === 'ne' ? 'दिन' : 'days'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SourceLine meta={SAFE_SPRAYING_GUIDE} lang={lang} />
      </section>
    </div>
  );
};
