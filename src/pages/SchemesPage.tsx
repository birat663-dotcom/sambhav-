import React, { useState } from 'react';
import { FileText, Landmark } from 'lucide-react';
import { Lang, SCHEMES } from '../data/farmData';
import { PageHeader, SourceLine } from '../components/SharedUI';

interface SchemesPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

export const SchemesPage: React.FC<SchemesPageProps> = ({ lang, isSpeaking, onReadAloud }) => {
  const [filter, setFilter] = useState<'all' | 'insurance' | 'subsidy' | 'soil' | 'training'>('all');

  const items = SCHEMES.filter((s) => filter === 'all' || s.category === filter);

  const readText =
    lang === 'ne'
      ? `सरकारी कृषि योजना र सुविधाहरू। ${items.map((i) => `${i.title.ne}: ${i.summary.ne}`).join(' ')}`
      : `Government schemes and support. ${items.map((i) => `${i.title.en}: ${i.summary.en}`).join(' ')}`;

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'सरकारी योजना र सुविधा' : 'Government Schemes'}
        subtitle={
          lang === 'ne'
            ? 'अनुदान, बाली बिमा, माटो परीक्षण र किसान तालिम — कसरी आवेदन दिने?'
            : 'Subsidies, crop insurance, soil testing, and training details'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#E1DBC9] bg-white p-1.5">
        {(
          [
            { id: 'all', label: lang === 'ne' ? 'सबै' : 'All' },
            { id: 'insurance', label: lang === 'ne' ? 'बाली बिमा' : 'Insurance' },
            { id: 'subsidy', label: lang === 'ne' ? 'अनुदान' : 'Subsidies' },
            { id: 'soil', label: lang === 'ne' ? 'माटो जाँच' : 'Soil Test' },
            { id: 'training', label: lang === 'ne' ? 'तालिम' : 'Training' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[42px] rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap ${
              filter === tab.id ? 'bg-[#236B38] text-white' : 'text-[#5A4D40] hover:bg-[#EDF3EA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {items.map((scheme) => (
          <article key={scheme.id} className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-4">
            <div>
              <h2 className="flex items-start gap-2 text-xl font-bold text-[#261E16]">
                <Landmark className="mt-1 h-5 w-5 shrink-0 text-[#236B38]" />
                <span>{scheme.title[lang]}</span>
              </h2>
              <p className="mt-1.5 text-base text-[#463A30]">{scheme.summary[lang]}</p>
            </div>

            <div className="rounded-xl bg-[#EDF3EA] p-3.5 text-sm text-[#261E16]">
              <strong>{lang === 'ne' ? 'कसले पाउँछ:' : 'Who can apply:'}</strong> {scheme.whoCanApply[lang]}
              <br />
              <strong>{lang === 'ne' ? 'कार्यालय:' : 'Where to go:'}</strong> {scheme.office[lang]}
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#1B542C]">
                {lang === 'ne' ? 'कसरी आवेदन दिने?' : 'How to Apply'}
              </h3>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm text-[#261E16]">
                {scheme.howToApply.map((step, i) => (
                  <li key={i}>{step[lang]}</li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#7A4B2A]">
                <FileText className="h-4 w-4" />
                <span>{lang === 'ne' ? 'चाहिने कागजपत्र' : 'Required Documents'}</span>
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-[#463A30]">
                {scheme.documents.map((doc, i) => (
                  <li key={i}>{doc[lang]}</li>
                ))}
              </ul>
            </div>

            <SourceLine meta={scheme} lang={lang} />
          </article>
        ))}
      </div>
    </div>
  );
};
