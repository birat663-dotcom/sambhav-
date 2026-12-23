import React, { useState } from 'react';
import { CheckCircle2, Share2 } from 'lucide-react';
import { HELP_GUIDANCE, Lang } from '../data/farmData';
import { DiagnosisResult } from '../utils/types';
import { PageHeader, PoisoningBanner, SourceLine } from '../components/SharedUI';

interface HelpPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  activeDiagnosis: DiagnosisResult | null;
}

export const HelpPage: React.FC<HelpPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  activeDiagnosis,
}) => {
  const [shareNote, setShareNote] = useState('');

  const shareWithTechnician = async () => {
    const text = activeDiagnosis
      ? lang === 'ne'
        ? `नमस्ते कृषि प्राविधिकज्यू,\nमेरो बाली: ${activeDiagnosis.cropName}\nदेखिएको समस्या: ${activeDiagnosis.unsure ? 'पक्का भएन' : activeDiagnosis.problemName}\nअवस्था: ${activeDiagnosis.severity}\nस्थिति: ${activeDiagnosis.unsure ? 'पक्का भएन (रासायनिक विषादी दिइएको छैन)' : activeDiagnosis.checkerAgreed ? 'जाँच र रुजु भएको' : 'जाँच भएको'}\nकृपया सल्लाह दिनुहोला।`
        : `Hello technician,\nCrop: ${activeDiagnosis.cropName}\nProblem: ${activeDiagnosis.unsure ? 'Not certain' : activeDiagnosis.problemName}\nSeverity: ${activeDiagnosis.severity}\nStatus: ${activeDiagnosis.unsure ? 'Not certain (no chemical given)' : activeDiagnosis.checkerAgreed ? 'Verified agreement' : 'Checked'}\nPlease advise.`
      : lang === 'ne'
      ? 'नमस्ते कृषि प्राविधिकज्यू, मलाई मेरो बालीबारे सल्लाह चाहिएको छ।'
      : 'Hello technician, I need help with my crop.';

    try {
      if (navigator.share) {
        await navigator.share({ title: 'KrishiAI सहायता विवरण', text });
        setShareNote(lang === 'ne' ? 'पठाउन तयार भयो।' : 'Shared.');
        return;
      }
    } catch {
      // Fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
      setShareNote(
        lang === 'ne'
          ? 'सन्देश कपी भयो! अब नजिकको कृषि प्राविधिकलाई देखाउनुहोस् वा पठाउनुहोस्।'
          : 'Message copied! Share it with a local agricultural technician.'
      );
    } catch {
      setShareNote(lang === 'ne' ? 'कपी गर्न सकिएन।' : 'Could not copy.');
    }
  };

  const readScript = HELP_GUIDANCE.map(
    (g) => `${g.title[lang]}। ${g.points.map((p) => p[lang]).join('। ')}`
  ).join(' ');

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'सहायता मार्गदर्शन' : 'Help & Guidance'}
        subtitle={
          lang === 'ne'
            ? 'कहाँबाट सल्लाह लिने, के लिएर जाने र विषादी किन्नुअघि के सोध्ने'
            : 'Where to get local help, what to bring, and what to ask'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readScript)}
      />

      <PoisoningBanner lang={lang} />

      {/* Share Check-up Summary */}
      <section className="leaf-corner border border-[#D8E5D3] bg-[#EDF3EA] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-lg">
          <h2 className="text-lg font-bold text-[#1B542C]">
            {lang === 'ne'
              ? 'बिरुवा जाँचको विवरण प्राविधिकलाई पठाउनुहोस्'
              : 'Share Check-up Summary with a Technician'}
          </h2>
          <p className="mt-1 text-sm text-[#261E16]">
            {activeDiagnosis
              ? `${activeDiagnosis.cropName} — ${activeDiagnosis.unsure ? (lang === 'ne' ? 'पक्का भएन' : 'Not certain') : activeDiagnosis.problemName}`
              : lang === 'ne'
              ? 'पहिले बिरुवा जाँच गर्नुहोस्, त्यसपछि विवरण तुरुन्त सेयर गर्न सकिन्छ।'
              : 'Run a check-up first or share a short help message.'}
          </p>
        </div>
        <button
          type="button"
          onClick={shareWithTechnician}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#236B38] px-5 text-sm font-bold text-white"
        >
          <Share2 className="h-5 w-5" />
          <span>{lang === 'ne' ? 'विवरण पठाउनुहोस्' : 'Share Summary'}</span>
        </button>
        {shareNote && <p className="w-full text-sm font-semibold text-[#1B542C]">{shareNote}</p>}
      </section>

      {/* Plain Practical Guidance Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {HELP_GUIDANCE.map((guide) => (
          <section
            key={guide.id}
            className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-3"
          >
            <h3 className="text-lg font-bold text-[#184E27]">{guide.title[lang]}</h3>
            <ul className="space-y-2">
              {guide.points.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#261E16]">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#216835]" />
                  <span>{pt[lang]}</span>
                </li>
              ))}
            </ul>
            <SourceLine meta={guide} lang={lang} />
          </section>
        ))}
      </div>
    </div>
  );
};
