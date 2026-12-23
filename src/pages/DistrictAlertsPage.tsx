import React, { useMemo, useState } from 'react';
import { Megaphone, Plus } from 'lucide-react';
import { DISTRICT_ALERTS, Lang, NEPAL_DISTRICTS, PLANTS } from '../data/farmData';
import { UserDistrictAlert } from '../utils/types';
import { todayIso } from '../utils/helpers';
import { ClipboardClasp } from '../components/ClinicIcons';
import { PageHeader, SourceLine } from '../components/SharedUI';

interface DistrictAlertsPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  userAlerts: UserDistrictAlert[];
  onAddUserAlert: (alert: UserDistrictAlert) => void;
}

export const DistrictAlertsPage: React.FC<DistrictAlertsPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  userAlerts,
  onAddUserAlert,
}) => {
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [repDistrict, setRepDistrict] = useState('kavre');
  const [repCrop, setRepCrop] = useState('tomato');
  const [repProblem, setRepProblem] = useState('');
  const [repSeverity, setRepSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');
  const [showForm, setShowForm] = useState(false);

  const combined = useMemo(() => {
    const locals = userAlerts.map((u) => ({
      id: u.id,
      districtId: u.districtId,
      plantId: u.plantId,
      problemName: u.problemName,
      severity: u.severity,
      date: u.date,
      count: 1,
      advice:
        lang === 'ne'
          ? 'पहिले घरेलु उपाय अपनाउनुहोस् र रोग फैलँदै गएमा प्राविधिकलाई देखाउनुहोस्।'
          : 'Try natural care first and ask a technician if spreading.',
      isDemo: false,
      meta: {
        source: { ne: 'नाम नखुलाई पठाइएको स्थानीय सूचना', en: 'Anonymous local report' },
        lastChecked: u.date,
        verified: false,
      },
    }));

    const demos = DISTRICT_ALERTS.map((d) => ({
      id: d.id,
      districtId: d.districtId,
      plantId: d.plantId,
      problemName: d.problemName[lang],
      severity: d.severity,
      date: d.date,
      count: d.reportedCount,
      advice: d.adviceShort[lang],
      isDemo: d.isDemo,
      meta: { source: d.source, lastChecked: d.lastChecked, verified: d.verified },
    }));

    return [...locals, ...demos].filter(
      (a) => districtFilter === 'ALL' || a.districtId === districtFilter
    );
  }, [userAlerts, districtFilter, lang]);

  const submitAnonymous = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repProblem.trim()) return;
    onAddUserAlert({
      id: `ual-${Date.now()}`,
      districtId: repDistrict,
      plantId: repCrop,
      problemName: repProblem.trim(),
      severity: repSeverity,
      date: todayIso(),
      isDemo: false,
    });
    setRepProblem('');
    setShowForm(false);
  };

  const sevText = (s: string) => {
    if (s === 'severe') return lang === 'ne' ? 'गम्भीर' : 'Severe';
    if (s === 'moderate') return lang === 'ne' ? 'मध्यम' : 'Moderate';
    return lang === 'ne' ? 'सामान्य' : 'Mild';
  };

  const readText =
    lang === 'ne'
      ? `जिल्ला रोग सूचना पाटी। यहाँ किसानको नाम वा ठेगाना बिना बाली र जिल्ला अनुसार देखिएका समस्या छन्। नमुना सूचना स्पष्ट रूपमा नमुना भनी लेखिएको छ।`
      : 'District alert board shows recent crop issues by district without personal names or exact locations. Demo entries are labeled sample.';

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'जिल्ला रोग सूचना पाटी' : 'District Alert Board'}
        subtitle={
          lang === 'ne'
            ? 'कुन जिल्ला र बालीमा कुन रोग देखियो (नाम र घर ठेगाना बिना)'
            : 'Anonymous crop problems by district — no names or exact locations'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label={lang === 'ne' ? 'जिल्ला छान्नुहोस्' : 'Filter district'}
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm font-semibold"
        >
          <option value="ALL">{lang === 'ne' ? 'सबै जिल्ला' : 'All Districts'}</option>
          {NEPAL_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name[lang]}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'ne' ? 'समस्या सूचना थप्नुहोस्' : 'Report Anonymously'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitAnonymous} className="overflow-hidden rounded-2xl clinic-slip">
          <ClipboardClasp title={lang === 'ne' ? 'नाम नखुलाई रोग सूचना पठाउनुहोस्' : 'Anonymous Report'} />
          <div className="p-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={repDistrict}
              onChange={(e) => setRepDistrict(e.target.value)}
              className="min-h-[46px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-base"
            >
              {NEPAL_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[lang]}
                </option>
              ))}
            </select>
            <select
              value={repCrop}
              onChange={(e) => setRepCrop(e.target.value)}
              className="min-h-[46px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-base"
            >
              {PLANTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name[lang]}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={repProblem}
              onChange={(e) => setRepProblem(e.target.value)}
              placeholder={lang === 'ne' ? 'रोग/कीराको नाम (नाम वा ठेगाना नलेख्नुहोस्)' : 'Problem name (do not add name/address)'}
              className="min-h-[46px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-base"
            />
            <select
              value={repSeverity}
              onChange={(e) => setRepSeverity(e.target.value as 'mild' | 'moderate' | 'severe')}
              className="min-h-[46px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-base"
            >
              <option value="mild">{lang === 'ne' ? 'सामान्य' : 'Mild'}</option>
              <option value="moderate">{lang === 'ne' ? 'मध्यम' : 'Moderate'}</option>
              <option value="severe">{lang === 'ne' ? 'गम्भीर' : 'Severe'}</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 min-h-[48px] rounded-xl bg-[#216835] text-base font-bold text-white"
            >
              {lang === 'ne' ? 'सूचना पाटीमा राख्नुहोस्' : 'Post to Alert Board'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {combined.map((item) => {
          const dist = NEPAL_DISTRICTS.find((d) => d.id === item.districtId);
          const crop = PLANTS.find((p) => p.id === item.plantId);
          return (
            <article key={item.id} className="leaf-corner border border-[#DCD5C0] bg-[#FFFCF4] p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-[#5A4D40] tabular-nums">
                  {dist?.name[lang]} · {crop?.name[lang]} · {item.date}
                </p>
                {item.isDemo && (
                  <span className="shrink-0 text-xs font-bold text-[#9A3412]">
                    {lang === 'ne' ? 'नमुना' : 'Sample'}
                  </span>
                )}
              </div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-[#261E16]">
                <Megaphone className="h-5 w-5 shrink-0 text-[#9A3412]" />
                <span>{item.problemName}</span>
              </h2>
              <p className="text-sm font-semibold text-[#7A4B2A] tabular-nums">
                {sevText(item.severity)} ·{' '}
                {lang === 'ne' ? `${item.count} रिपोर्ट` : `${item.count} report(s)`}
              </p>
              <p className="text-sm text-[#261E16]">{item.advice}</p>
              <SourceLine meta={item.meta} lang={lang} />
            </article>
          );
        })}
      </div>
    </div>
  );
};
