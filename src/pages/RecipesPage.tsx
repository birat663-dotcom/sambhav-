import React, { useState } from 'react';
import { Clock, ShieldAlert } from 'lucide-react';
import { Lang, NATURAL_RECIPES, NaturalRecipe } from '../data/farmData';
import { CropImage } from '../components/BotanicalVisuals';
import { PageHeader, SourceLine } from '../components/SharedUI';

interface RecipesPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

export const RecipesPage: React.FC<RecipesPageProps> = ({ lang, isSpeaking, onReadAloud }) => {
  const [selected, setSelected] = useState<NaturalRecipe | null>(null);

  if (selected) {
    const readText =
      lang === 'ne'
        ? `${selected.title.ne}। सड्न लाग्ने समय ${selected.fermentDays} दिन। आवश्यक सामग्री: ${selected.materials
            .map((m) => `${m.item.ne} ${m.amount.ne}`)
            .join(', ')}। बनाउने तरिका: ${selected.steps.map((s) => s.ne).join(' ')} सुरक्षा: ${selected.hygieneSafety.ne}`
        : `${selected.title.en}. Ferment ${selected.fermentDays} days. Steps: ${selected.steps.map((s) => s.en).join(' ')} Safety: ${selected.hygieneSafety.en}`;

    return (
      <div className="space-y-5">
        <PageHeader
          title={selected.title[lang]}
          subtitle={selected.subtitle[lang]}
          lang={lang}
          onBack={() => setSelected(null)}
          isSpeaking={isSpeaking}
          onReadAloud={() => onReadAloud(readText)}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4">
            <CropImage
              src={selected.imageUrl}
              alt={selected.title[lang]}
              illustrationKey={selected.illustrationKey}
              className="aspect-[4/3] w-full leaf-corner border border-[#E1DBC9]"
            />
            <div className="leaf-corner-soft border border-[#E1DBC9] bg-[#EDF3EA] p-4 space-y-2">
              <p className="flex items-center gap-2 text-base font-bold text-[#1B542C] tabular-nums">
                <Clock className="h-5 w-5" />
                <span>
                  {lang === 'ne' ? `सड्ने समय: ${selected.fermentDays} दिन` : `Ferment: ${selected.fermentDays} days`}
                </span>
              </p>
              <p className="text-sm text-[#261E16]">
                <strong>{lang === 'ne' ? 'मिसावट:' : 'Dilution:'}</strong> {selected.dilution[lang]}
              </p>
              <p className="text-sm text-[#261E16]">
                <strong>{lang === 'ne' ? 'कुन कीरामा:' : 'For:'}</strong> {selected.targets[lang]}
              </p>
              <SourceLine meta={selected} lang={lang} className="pt-1" />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-5">
            {/* Materials */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="text-lg font-bold text-[#261E16]">
                {lang === 'ne' ? 'चाहिने सामग्री र मात्रा' : 'Materials & Amounts'}
              </h2>
              <div className="mt-3 divide-y divide-[#EDE8DA]">
                {selected.materials.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="text-base text-[#261E16]">{m.item[lang]}</span>
                    <span className="text-base font-bold text-[#1B542C] tabular-nums shrink-0">
                      {m.amount[lang]}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Step by step */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="text-lg font-bold text-[#261E16]">
                {lang === 'ne' ? 'बनाउने तरिका (चरणबद्ध)' : 'Step-by-Step Guide'}
              </h2>
              <ol className="mt-3 space-y-3">
                {selected.steps.map((st, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#236B38] text-sm font-bold text-white tabular-nums">
                      {idx + 1}
                    </span>
                    <p className="pt-1 text-base text-[#261E16]">{st[lang]}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* How to apply + safety */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-[#EDF3EA] p-5">
              <h2 className="text-base font-bold text-[#1B542C]">
                {lang === 'ne' ? 'कसरी छर्ने?' : 'How to Apply'}
              </h2>
              <p className="mt-1.5 text-base text-[#261E16]">{selected.howToApply[lang]}</p>
            </section>

            <section className="leaf-corner-soft border border-[#D97706]/35 bg-[#FFFBEB] p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#92400E]">
                <ShieldAlert className="h-5 w-5" />
                <span>{lang === 'ne' ? 'सरसफाइ र सुरक्षा' : 'Hygiene & Safety'}</span>
              </h2>
              <p className="mt-1.5 text-base text-[#78350F]">{selected.hygieneSafety[lang]}</p>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'घरेलु विषादी र झोलमल (अफलाइन)' : 'Natural Pesticides (Offline)'}
        subtitle={
          lang === 'ne'
            ? 'गाईवस्तुको गहुँत, गोबर, नीम र लसुन-खुर्सानीबाट सुरक्षित जैविक उपाय'
            : 'Safe homemade mixes using cattle urine, neem, garlic, and wood ash'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() =>
          onReadAloud(
            lang === 'ne'
              ? 'यहाँ झोलमल ३, नीमको पातको झोल, लसुन खुर्सानी झोल र गोमूत्र खरानी घोल बनाउने सरल विधिहरू छन्। कुनै एक विधि छान्नुहोस्।'
              : 'Choose a homemade recipe: Jholmal-3, Neem Leaf Spray, Garlic-Chili Spray, or Cattle Urine and Wood-Ash Mix.'
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {NATURAL_RECIPES.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            onClick={() => setSelected(recipe)}
            className="group flex flex-col overflow-hidden leaf-corner border border-[#E1DBC9] bg-white text-left hover:border-[#236B38]"
          >
            <CropImage
              src={recipe.imageUrl}
              alt={recipe.title[lang]}
              illustrationKey={recipe.illustrationKey}
              className="aspect-[16/10] w-full"
            />
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-semibold text-[#7A4B2A] tabular-nums">
                {lang === 'ne' ? `सड्ने समय: ${recipe.fermentDays} दिन` : `Ferment: ${recipe.fermentDays} days`}
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#261E16] group-hover:text-[#236B38]">
                {recipe.title[lang]}
              </h2>
              <p className="mt-1 text-sm text-[#5A4D40]">{recipe.subtitle[lang]}</p>
              <SourceLine meta={recipe} lang={lang} className="mt-auto pt-3" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
