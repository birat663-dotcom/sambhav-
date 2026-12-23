import React, { useMemo, useState } from 'react';
import { Droplets, Package, Search, ShieldCheck, Sprout } from 'lucide-react';
import { Lang, PLANTS, PlantRecord } from '../data/farmData';
import { CropImage } from '../components/BotanicalVisuals';
import { PageHeader, SourceLine } from '../components/SharedUI';

interface PlantsPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

export const PlantsPage: React.FC<PlantsPageProps> = ({ lang, isSpeaking, onReadAloud }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'vegetable' | 'grain'>('all');
  const [selected, setSelected] = useState<PlantRecord | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLANTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.ne.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.shortNote.ne.toLowerCase().includes(q) ||
        p.shortNote.en.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (selected) {
    const readText =
      lang === 'ne'
        ? `${selected.name.ne}। ${selected.shortNote.ne}। जातहरू: ${selected.seedVarieties.map((v) => v.ne).join(', ')}। भण्डारण: ${selected.storageAfterHarvest.ne}`
        : `${selected.name.en}. ${selected.shortNote.en}. Varieties: ${selected.seedVarieties.map((v) => v.en).join(', ')}. Storage: ${selected.storageAfterHarvest.en}`;

    return (
      <div className="space-y-5">
        <PageHeader
          title={selected.name[lang]}
          subtitle={selected.shortNote[lang]}
          lang={lang}
          onBack={() => setSelected(null)}
          isSpeaking={isSpeaking}
          onReadAloud={() => onReadAloud(readText)}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-1 space-y-4">
            <CropImage
              src={selected.imageUrl}
              alt={selected.name[lang]}
              illustrationKey={selected.illustrationKey}
              className="aspect-[4/3] w-full leaf-corner border border-[#E1DBC9]"
            />
            <div className="leaf-corner-soft border border-[#E1DBC9] bg-white p-4 space-y-2.5">
              <h2 className="font-bold text-[#1B542C]">
                {lang === 'ne' ? 'माटो र मौसम' : 'Soil & Season'}
              </h2>
              <p className="text-sm text-[#261E16]">
                <strong>{lang === 'ne' ? 'मौसम:' : 'Season:'}</strong> {selected.seasonSummary[lang]}
              </p>
              <p className="text-sm text-[#261E16]">
                <strong>{lang === 'ne' ? 'माटो:' : 'Soil:'}</strong> {selected.soilSummary[lang]}
              </p>
              <p className="text-sm text-[#261E16] tabular-nums">
                <strong>{lang === 'ne' ? 'बीउ दर:' : 'Seed rate:'}</strong>{' '}
                {selected.seedRateKgPerRopani} kg / {lang === 'ne' ? 'रोपनी' : 'ropani'}
              </p>
              <SourceLine meta={selected} lang={lang} />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-5">
            {/* Seed Varieties */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
                <Sprout className="h-5 w-5 text-[#236B38]" />
                <span>{lang === 'ne' ? 'उपयुक्त बीउ जातहरू' : 'Suitable Seed Varieties'}</span>
              </h2>
              <div className="mt-3 divide-y divide-[#EDE8DA]">
                {selected.seedVarieties.map((v, i) => (
                  <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="font-bold text-[#261E16]">{v[lang]}</p>
                    <p className="text-sm text-[#5A4D40]">{v.note[lang]}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Water Needs at 4 Stages */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
                <Droplets className="h-5 w-5 text-[#236B38]" />
                <span>{lang === 'ne' ? 'सिँचाइ (पानी) आवश्यकता' : 'Water Needs by Stage'}</span>
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selected.waterStages.map((w) => (
                  <div key={w.stage} className="rounded-xl bg-[#EDF3EA]/70 p-4">
                    <h3 className="font-bold text-[#1B542C]">{w.stageLabel[lang]}</h3>
                    <p className="mt-1 text-sm font-semibold text-[#261E16]">{w.frequency[lang]}</p>
                    <p className="mt-1 text-sm text-[#463A30]">{w.amountNote[lang]}</p>
                    <p className="mt-1 text-xs text-[#5A4D40]">{w.soilNote[lang]}</p>
                    <p className="mt-0.5 text-xs text-[#5A4D40]">{w.seasonNote[lang]}</p>
                  </div>
                ))}
              </div>
              <SourceLine meta={selected.waterStages[0]} lang={lang} className="mt-3" />
            </section>

            {/* Common Pests & Diseases */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
                <ShieldCheck className="h-5 w-5 text-[#236B38]" />
                <span>{lang === 'ne' ? 'प्रमुख रोग र कीरा' : 'Common Pests & Diseases'}</span>
              </h2>
              <div className="mt-3 space-y-4">
                {selected.pestsAndDiseases.map((pd) => (
                  <div key={pd.id} className="border-b border-[#EDE8DA] pb-4 last:border-b-0 last:pb-0">
                    <p className="text-base font-bold text-[#261E16]">
                      {pd.name[lang]}{' '}
                      <span className="text-xs font-normal text-[#5A4D40]">
                        · {pd.kind === 'pest' ? (lang === 'ne' ? 'कीरा' : 'Pest') : lang === 'ne' ? 'रोग' : 'Disease'}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-[#463A30]">
                      <strong>{lang === 'ne' ? 'लक्षण:' : 'Signs:'}</strong> {pd.symptoms[lang]}
                    </p>
                    <p className="mt-1 text-sm text-[#1B542C]">
                      <strong>{lang === 'ne' ? 'रोकथाम:' : 'Prevention:'}</strong> {pd.prevention[lang]}
                    </p>
                    <p className="mt-1 text-sm text-[#261E16]">
                      <strong>{lang === 'ne' ? 'घरेलु उपाय पहिले:' : 'Natural first:'}</strong> {pd.naturalFirst[lang]}
                    </p>
                    <SourceLine meta={pd} lang={lang} className="mt-1.5" />
                  </div>
                ))}
              </div>
            </section>

            {/* Fertiliser */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="text-lg font-bold text-[#261E16]">
                {lang === 'ne' ? 'मलको तालिका (प्रति रोपनी)' : 'Fertiliser Plan (per Ropani)'}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
                <div className="rounded-xl bg-[#F2EAE0] p-3">
                  <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'गोबरमल' : 'Compost'}</p>
                  <p className="text-lg font-bold text-[#261E16]">{selected.fertiliser.organicPerRopaniKg} kg</p>
                </div>
                <div className="rounded-xl bg-[#F7F5EE] p-3">
                  <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'युरिया' : 'Urea'}</p>
                  <p className="text-lg font-bold text-[#261E16]">{selected.fertiliser.ureaPerRopaniKg} kg</p>
                </div>
                <div className="rounded-xl bg-[#F7F5EE] p-3">
                  <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'डीएपी' : 'DAP'}</p>
                  <p className="text-lg font-bold text-[#261E16]">{selected.fertiliser.dapPerRopaniKg} kg</p>
                </div>
                <div className="rounded-xl bg-[#F7F5EE] p-3">
                  <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'पोटास' : 'Potash'}</p>
                  <p className="text-lg font-bold text-[#261E16]">{selected.fertiliser.potashPerRopaniKg} kg</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#463A30]">{selected.fertiliser.basal[lang]}</p>
              <p className="mt-1 text-sm text-[#463A30]">{selected.fertiliser.topDress[lang]}</p>
              <SourceLine meta={selected.fertiliser} lang={lang} className="mt-2" />
            </section>

            {/* Allowed Pesticides */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-[#F2EAE0] p-5">
              <h2 className="text-lg font-bold text-[#7A4B2A]">
                {lang === 'ne' ? 'अधिकृत विषादी र पर्खने दिन (अन्तिम विकल्प)' : 'Allowed Pesticides & Waiting Period'}
              </h2>
              <div className="mt-3 space-y-3">
                {selected.allowedPesticides.map((a) => (
                  <div key={a.id} className="border-b border-[#DDD0BE] pb-3 last:border-b-0 last:pb-0">
                    <p className="font-bold text-[#261E16]">{a.name[lang]}</p>
                    <p className="text-sm text-[#463A30] tabular-nums">
                      {lang === 'ne'
                        ? `लक्ष्य: ${a.target.ne} · मात्रा: ${a.dosePerLiter} · पर्खने दिन: ${a.waitingPeriodDays} दिन`
                        : `Target: ${a.target.en} · Dose: ${a.dosePerLiter} · Wait: ${a.waitingPeriodDays} days`}
                    </p>
                    <p className="mt-0.5 text-sm text-[#5A4D40]">{a.safetyNote[lang]}</p>
                    <SourceLine meta={a} lang={lang} className="mt-1" />
                  </div>
                ))}
              </div>
            </section>

            {/* Post-harvest storage */}
            <section className="leaf-corner-soft border border-[#E1DBC9] bg-white p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
                <Package className="h-5 w-5 text-[#236B38]" />
                <span>{lang === 'ne' ? 'काटेपछिको भण्डारण' : 'Storage After Harvest'}</span>
              </h2>
              <p className="mt-2 text-base text-[#261E16]">{selected.storageAfterHarvest[lang]}</p>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'बिरुवाहरू (अफलाइन)' : 'Plants Guide (Offline)'}
        subtitle={
          lang === 'ne'
            ? 'बीउ, पानी, मल, रोग-कीरा र भण्डारण — इन्टरनेट बिना पनि खुल्छ'
            : 'Seeds, water, fertiliser, pests, and storage — works offline'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() =>
          onReadAloud(
            lang === 'ne'
              ? 'यो बिरुवा जानकारी पृष्ठ हो। गोलभेडा, धान, मकै, आलु, काउली र खुर्सानी मध्ये कुनै एक बाली छानेर बीउ, पानी, मल र रोगको जानकारी हेर्नुहोस्।'
              : 'Browse plants offline including Tomato, Paddy Rice, Maize, Potato, Cauliflower, and Chili.'
          )
        }
      />

      {/* Search + filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5A4D40]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ne' ? 'बाली खोज्नुहोस् (जस्तै: गोलभेडा, धान)...' : 'Search crop (e.g., tomato, rice)...'}
            className="min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-white pl-11 pr-4 text-base text-[#261E16] focus:border-[#236B38] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-[#E1DBC9] bg-white p-1">
          {(
            [
              { id: 'all', label: lang === 'ne' ? 'सबै' : 'All' },
              { id: 'vegetable', label: lang === 'ne' ? 'तरकारी' : 'Vegetables' },
              { id: 'grain', label: lang === 'ne' ? 'अन्न' : 'Grains' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                category === tab.id ? 'bg-[#236B38] text-white' : 'text-[#5A4D40] hover:bg-[#EDF3EA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((plant) => (
          <button
            key={plant.id}
            type="button"
            onClick={() => setSelected(plant)}
            className="group flex flex-col overflow-hidden leaf-corner border border-[#E1DBC9] bg-white text-left transition-transform duration-150 active:scale-[0.99] hover:border-[#236B38]"
          >
            <CropImage
              src={plant.imageUrl}
              alt={plant.name[lang]}
              illustrationKey={plant.illustrationKey}
              className="aspect-[4/3] w-full"
            />
            <div className="flex flex-1 flex-col p-4">
              <h2 className="text-xl font-bold text-[#261E16] group-hover:text-[#236B38]">
                {plant.name[lang]}
              </h2>
              <p className="mt-1 text-sm text-[#5A4D40] line-clamp-2">{plant.shortNote[lang]}</p>
              <SourceLine meta={plant} lang={lang} className="mt-auto pt-3" />
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-base text-[#5A4D40]">
          {lang === 'ne' ? 'यो नामको बाली भेटिएन।' : 'No matching plant found.'}
        </p>
      )}
    </div>
  );
};
