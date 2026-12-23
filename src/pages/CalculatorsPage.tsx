import React, { useMemo, useState } from 'react';
import { Calculator, Droplets } from 'lucide-react';
import { LAND_UNITS, Lang, PLANTS } from '../data/farmData';
import { PageHeader, SourceLine } from '../components/SharedUI';

interface CalculatorsPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

export const CalculatorsPage: React.FC<CalculatorsPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
}) => {
  const [plantId, setPlantId] = useState(PLANTS[0].id);
  const [area, setArea] = useState('1');
  const [unit, setUnit] = useState<'ropani' | 'kattha' | 'bigha'>('ropani');

  // Spray mixing calculator
  const [dosePerLiter, setDosePerLiter] = useState('2');
  const [doseUnit, setDoseUnit] = useState<'ml' | 'g'>('ml');
  const [tankLiters, setTankLiters] = useState('16');

  const selectedPlant = useMemo(() => PLANTS.find((p) => p.id === plantId) || PLANTS[0], [plantId]);

  const calc = useMemo(() => {
    const val = Math.max(0, Number(area) || 0);
    const sqM = val * LAND_UNITS[unit].sqMeters;
    const ropaniEq = sqM / LAND_UNITS.ropani.sqMeters;
    return {
      sqM,
      ropaniEq,
      seedKg: ropaniEq * selectedPlant.seedRateKgPerRopani,
      organicKg: ropaniEq * selectedPlant.fertiliser.organicPerRopaniKg,
      ureaKg: ropaniEq * selectedPlant.fertiliser.ureaPerRopaniKg,
      dapKg: ropaniEq * selectedPlant.fertiliser.dapPerRopaniKg,
      potashKg: ropaniEq * selectedPlant.fertiliser.potashPerRopaniKg,
    };
  }, [area, unit, selectedPlant]);

  const sprayTotal = useMemo(() => {
    const d = Math.max(0, Number(dosePerLiter) || 0);
    const t = Math.max(0, Number(tankLiters) || 0);
    return d * t;
  }, [dosePerLiter, tankLiters]);

  const readText =
    lang === 'ne'
      ? `${selectedPlant.name.ne} को लागि ${area} ${LAND_UNITS[unit].label.ne} मा अनुमानित बीउ ${calc.seedKg.toFixed(2)} केजी, गोबरमल ${Math.round(calc.organicKg)} केजी, युरिया ${calc.ureaKg.toFixed(1)} केजी, डीएपी ${calc.dapKg.toFixed(1)} केजी र पोटास ${calc.potashKg.toFixed(1)} केजी। स्प्रे ट्याङ्की ${tankLiters} लिटरमा ${sprayTotal.toFixed(1)} ${doseUnit === 'ml' ? 'एमएल' : 'ग्राम'} औषधि।`
      : `For ${selectedPlant.name.en} on ${area} ${unit}: seed ${calc.seedKg.toFixed(2)} kg, compost ${Math.round(calc.organicKg)} kg, Urea ${calc.ureaKg.toFixed(1)} kg, DAP ${calc.dapKg.toFixed(1)} kg, Potash ${calc.potashKg.toFixed(1)} kg. Spray mix: ${sprayTotal.toFixed(1)} ${doseUnit} in ${tankLiters} liters.`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={lang === 'ne' ? 'बीउ, मल र विषादी हिसाब' : 'Seed, Fertiliser & Spray Calculator'}
        subtitle={
          lang === 'ne'
            ? 'रोपनी, कठ्ठा वा बिघा अनुसार र स्प्रे ट्याङ्कीमा कति मिसाउने'
            : 'Exact calculations from the app data file in Nepali land units'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Seed & Fertiliser Calculator */}
        <section className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
            <Calculator className="h-5 w-5 text-[#236B38]" />
            <span>{lang === 'ne' ? 'बीउ र मल हिसाब' : 'Seed & Fertiliser Calculator'}</span>
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="block text-sm font-semibold text-[#261E16]" htmlFor="calc-plant">
                {lang === 'ne' ? 'बाली छान्नुहोस्' : 'Choose Crop'}
              </label>
              <select
                id="calc-plant"
                value={plantId}
                onChange={(e) => setPlantId(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base"
              >
                {PLANTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-[#261E16]" htmlFor="calc-area">
                {lang === 'ne' ? 'जग्गा क्षेत्रफल' : 'Land Area'}
              </label>
              <input
                id="calc-area"
                type="number"
                min="0"
                step="0.25"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#261E16]" htmlFor="calc-unit">
                {lang === 'ne' ? 'एकाइ' : 'Unit'}
              </label>
              <select
                id="calc-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as 'ropani' | 'kattha' | 'bigha')}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-2 text-base"
              >
                <option value="ropani">{lang === 'ne' ? 'रोपनी' : 'Ropani'}</option>
                <option value="kattha">{lang === 'ne' ? 'कठ्ठा' : 'Kattha'}</option>
                <option value="bigha">{lang === 'ne' ? 'बिघा' : 'Bigha'}</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-[#5A4D40] tabular-nums">
            ≈ {calc.ropaniEq.toFixed(2)} {lang === 'ne' ? 'रोपनी' : 'ropani'} · {Math.round(calc.sqM)} m²
          </p>

          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl bg-[#EDF3EA] p-3.5">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'चाहिने बीउ' : 'Seed Needed'}</p>
              <p className="mt-0.5 text-xl font-bold text-[#1B542C]">
                {calc.seedKg < 0.2 ? `${Math.round(calc.seedKg * 1000)} g` : `${calc.seedKg.toFixed(2)} kg`}
              </p>
            </div>
            <div className="rounded-xl bg-[#F2EAE0] p-3.5">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'गोबरमल' : 'Compost'}</p>
              <p className="mt-0.5 text-xl font-bold text-[#7A4B2A]">{Math.round(calc.organicKg)} kg</p>
            </div>
            <div className="rounded-xl bg-[#F7F5EE] p-3.5">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'युरिया' : 'Urea'}</p>
              <p className="mt-0.5 text-xl font-bold text-[#261E16]">{calc.ureaKg.toFixed(1)} kg</p>
            </div>
            <div className="rounded-xl bg-[#F7F5EE] p-3.5">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'डीएपी' : 'DAP'}</p>
              <p className="mt-0.5 text-xl font-bold text-[#261E16]">{calc.dapKg.toFixed(1)} kg</p>
            </div>
            <div className="col-span-2 rounded-xl bg-[#F7F5EE] p-3.5">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'पोटास' : 'Potash'}</p>
              <p className="mt-0.5 text-xl font-bold text-[#261E16]">{calc.potashKg.toFixed(1)} kg</p>
            </div>
          </div>

          <SourceLine meta={selectedPlant.fertiliser} lang={lang} />
        </section>

        {/* Spray Mixing Calculator */}
        <section className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
            <Droplets className="h-5 w-5 text-[#236B38]" />
            <span>{lang === 'ne' ? 'स्प्रे घोल मिसाउने हिसाब' : 'Spray Tank Mixing Calculator'}</span>
          </h2>
          <p className="text-sm text-[#5A4D40]">
            {lang === 'ne'
              ? 'विषादीको बट्टा/लेबलमा लेखिएको प्रति लिटर मात्रा हाल्नुहोस्।'
              : 'Enter the label dose per liter written on your bottle.'}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-[#261E16]" htmlFor="spray-dose">
                {lang === 'ne' ? 'लेबल मात्रा (प्रति लिटर)' : 'Dose per Liter'}
              </label>
              <input
                id="spray-dose"
                type="number"
                min="0"
                step="0.5"
                value={dosePerLiter}
                onChange={(e) => setDosePerLiter(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#261E16]" htmlFor="spray-unit">
                {lang === 'ne' ? 'एकाइ' : 'Unit'}
              </label>
              <select
                id="spray-unit"
                value={doseUnit}
                onChange={(e) => setDoseUnit(e.target.value as 'ml' | 'g')}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base"
              >
                <option value="ml">ml / L</option>
                <option value="g">g / L</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-[#261E16]" htmlFor="spray-tank">
                {lang === 'ne' ? 'ट्याङ्कीको क्षमता (लिटर)' : 'Sprayer Tank Size (Liters)'}
              </label>
              <input
                id="spray-tank"
                type="number"
                min="1"
                step="1"
                value={tankLiters}
                onChange={(e) => setTankLiters(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-lg tabular-nums"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#EDF3EA] p-5 text-center tabular-nums">
            <p className="text-sm font-semibold text-[#1B542C]">
              {lang === 'ne' ? 'एक ट्याङ्कीमा मिसाउने कुल मात्रा' : 'Total to Mix in One Tank'}
            </p>
            <p className="mt-1 text-4xl font-bold text-[#236B38]">
              {sprayTotal.toFixed(1)} {doseUnit}
            </p>
            <p className="mt-1 text-sm text-[#463A30]">
              {lang === 'ne'
                ? `${tankLiters} लिटर सफा पानीमा मिसाउनुहोस्।`
                : `Mix thoroughly in ${tankLiters} liters of clean water.`}
            </p>
          </div>

          <div className="rounded-xl bg-[#F2EAE0] p-3.5 text-sm text-[#5A4D40]">
            {lang === 'ne'
              ? 'चेतावनी: कहिल्यै अन्दाजले धेरै विषादी नहाल्नुहोस्। सधैं नाप्ने बिर्को, पञ्जा र मास्क प्रयोग गर्नुहोस्।'
              : 'Safety: Never guess higher doses. Always use a measuring cap, gloves, and mask.'}
          </div>

          {/* Quick preset from data file */}
          <div className="border-t border-[#EDE8DA] pt-3">
            <p className="mb-2 text-xs font-semibold text-[#5A4D40]">
              {lang === 'ne' ? 'डेटा फाइलका नमूना मात्राहरू थिचेर भर्नुहोस्:' : 'Tap a sample dose from app data:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {PLANTS.flatMap((p) => p.allowedPesticides)
                .filter((v, idx, arr) => arr.findIndex((x) => x.activeIngredient === v.activeIngredient) === idx)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setDosePerLiter(String(p.doseValue));
                      setDoseUnit(p.doseUnit);
                    }}
                    className="min-h-[38px] rounded-lg border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-xs font-semibold text-[#261E16] hover:bg-[#EDF3EA]"
                  >
                    {p.activeIngredient.split(' ')[0]} · {p.dosePerLiter}
                  </button>
                ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
