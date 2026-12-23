import React, { useMemo, useState } from 'react';
import { Bell, Calendar, CheckCircle2, Circle, Plus, Trash2, Wallet } from 'lucide-react';
import { Lang, NEPAL_DISTRICTS, PLANTS } from '../data/farmData';
import { FarmPlan, LedgerEntry } from '../utils/types';
import { addDays, daysFromToday, formatNpr, todayIso } from '../utils/helpers';
import { PageHeader, SourceLine } from '../components/SharedUI';

interface FarmPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  farmPlan: FarmPlan | null;
  onSavePlan: (plan: FarmPlan) => void;
  ledger: LedgerEntry[];
  onSaveLedger: (entries: LedgerEntry[]) => void;
}

export const FarmPage: React.FC<FarmPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  farmPlan,
  onSavePlan,
  ledger,
  onSaveLedger,
}) => {
  const [districtId, setDistrictId] = useState(farmPlan?.districtId || 'kavre');
  const [plantId, setPlantId] = useState(farmPlan?.plantId || 'tomato');
  const [plantingDate, setPlantingDate] = useState(farmPlan?.plantingDate || todayIso());
  const [areaValue, setAreaValue] = useState(String(farmPlan?.areaValue ?? 1));
  const [areaUnit, setAreaUnit] = useState<'ropani' | 'kattha' | 'bigha'>(farmPlan?.areaUnit || 'ropani');

  // Expense/income diary form
  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [entryLabel, setEntryLabel] = useState('');
  const [entryAmount, setEntryAmount] = useState('');

  const selectedPlant = useMemo(
    () => PLANTS.find((p) => p.id === (farmPlan?.plantId || plantId)) || PLANTS[0],
    [farmPlan, plantId]
  );

  const selectedDistrict = useMemo(
    () => NEPAL_DISTRICTS.find((d) => d.id === (farmPlan?.districtId || districtId)) || NEPAL_DISTRICTS[0],
    [farmPlan, districtId]
  );

  const savePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const numericArea = Math.max(0.1, Number(areaValue) || 1);
    onSavePlan({
      id: `plan-${Date.now()}`,
      districtId,
      plantId,
      plantingDate,
      areaValue: numericArea,
      areaUnit,
      completedTaskOffsets: farmPlan?.plantId === plantId && farmPlan?.plantingDate === plantingDate ? farmPlan.completedTaskOffsets : [],
    });
  };

  const toggleTask = (offset: number) => {
    if (!farmPlan) return;
    const exists = farmPlan.completedTaskOffsets.includes(offset);
    const next = exists
      ? farmPlan.completedTaskOffsets.filter((o) => o !== offset)
      : [...farmPlan.completedTaskOffsets, offset];
    onSavePlan({ ...farmPlan, completedTaskOffsets: next });
  };

  const timelineItems = useMemo(() => {
    if (!farmPlan) return [];
    return selectedPlant.timeline.map((t) => {
      const dueDate = addDays(farmPlan.plantingDate, t.dayOffset);
      const diff = daysFromToday(dueDate);
      const done = farmPlan.completedTaskOffsets.includes(t.dayOffset);
      return { ...t, dueDate, diff, done };
    });
  }, [farmPlan, selectedPlant]);

  const upcomingReminders = timelineItems.filter((t) => !t.done && t.diff <= 3);

  const totals = useMemo(() => {
    const expense = ledger.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const income = ledger.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);
    return { expense, income, profit: income - expense };
  }, [ledger]);

  const addLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(entryAmount);
    if (!entryLabel.trim() || !amt || amt <= 0) return;
    const next: LedgerEntry[] = [
      {
        id: `led-${Date.now()}`,
        date: todayIso(),
        type: entryType,
        label: entryLabel.trim(),
        amount: amt,
      },
      ...ledger,
    ];
    onSaveLedger(next);
    setEntryLabel('');
    setEntryAmount('');
  };

  const removeLedgerEntry = (id: string) => {
    onSaveLedger(ledger.filter((item) => item.id !== id));
  };

  const catLabel = (cat: string) => {
    if (cat === 'sowing') return lang === 'ne' ? 'रोपाइँ' : 'Sowing';
    if (cat === 'water') return lang === 'ne' ? 'सिँचाइ' : 'Water';
    if (cat === 'fertiliser') return lang === 'ne' ? 'मल' : 'Fertiliser';
    if (cat === 'pest') return lang === 'ne' ? 'कीरा/रोग जाँच' : 'Pest check';
    return lang === 'ne' ? 'काट्ने/टिपने' : 'Harvest';
  };

  const readText = farmPlan
    ? lang === 'ne'
      ? `मेरो खेती। जिल्ला ${selectedDistrict.name.ne}, बाली ${selectedPlant.name.ne}। जम्मा खर्च ${totals.expense} रुपैयाँ, जम्मा आम्दानी ${totals.income} रुपैयाँ, ${totals.profit >= 0 ? 'नाफा' : 'नोक्सान'} ${Math.abs(totals.profit)} रुपैयाँ।`
      : `My Farm. District ${selectedDistrict.name.en}, crop ${selectedPlant.name.en}. Total expense ${totals.expense} rupees, income ${totals.income} rupees.`
    : lang === 'ne'
    ? 'मेरो खेतीमा जिल्ला, बाली र रोपेको मिति छानेर सिँचाइ, मल र रोग जाँचको तालिका बनाउनुहोस्। तल आम्दानी र खर्च टिपेर नाफा वा नोक्सान हेर्नुहोस्।'
    : 'Pick your district, crop, and planting date to build a farming timeline and track expenses and income.';

  return (
    <div className="space-y-6">
      <PageHeader
        title={lang === 'ne' ? 'मेरो खेती' : 'My Farm'}
        subtitle={
          lang === 'ne'
            ? 'रोपेको मिति अनुसार कार्यतालिका, सम्झना र आम्दानी-खर्च हिसाब'
            : 'Crop timeline, in-app reminders, and profit/loss diary'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      {/* In-App Reminders Banner */}
      {upcomingReminders.length > 0 && (
        <div className="leaf-corner-soft border border-[#D97706]/35 bg-[#FFFBEB] p-4 text-[#78350F]">
          <div className="flex items-start gap-2.5">
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
            <div>
              <p className="font-bold">
                {lang === 'ne'
                  ? `सम्झना (${upcomingReminders.length} काम नजिक छ)`
                  : `Reminder (${upcomingReminders.length} task(s) due soon)`}
              </p>
              <p className="mt-0.5 text-sm">
                {upcomingReminders[0].title[lang]} —{' '}
                <span className="tabular-nums">{upcomingReminders[0].dueDate}</span>
                {upcomingReminders[0].diff < 0
                  ? lang === 'ne'
                    ? ' (मिति बित्यो)'
                    : ' (overdue)'
                  : upcomingReminders[0].diff === 0
                  ? lang === 'ne'
                    ? ' (आज!)'
                    : ' (today!)'
                  : lang === 'ne'
                  ? ` (${upcomingReminders[0].diff} दिन बाँकी)`
                  : ` (in ${upcomingReminders[0].diff} days)`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {/* Farm Setup & Timeline */}
        <section className="space-y-5">
          <form onSubmit={savePlan} className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
              <Calendar className="h-5 w-5 text-[#236B38]" />
              <span>{lang === 'ne' ? 'मेरो बाली छान्नुहोस्' : 'Set Up Your Crop'}</span>
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-[#261E16]" htmlFor="farm-dist">
                  {lang === 'ne' ? 'जिल्ला' : 'District'}
                </label>
                <select
                  id="farm-dist"
                  value={districtId}
                  onChange={(e) => setDistrictId(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base"
                >
                  {NEPAL_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#261E16]" htmlFor="farm-crop">
                  {lang === 'ne' ? 'बाली' : 'Crop'}
                </label>
                <select
                  id="farm-crop"
                  value={plantId}
                  onChange={(e) => setPlantId(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base"
                >
                  {PLANTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#261E16]" htmlFor="farm-date">
                  {lang === 'ne' ? 'रोपेको मिति' : 'Planting Date'}
                </label>
                <input
                  id="farm-date"
                  type="date"
                  value={plantingDate}
                  onChange={(e) => setPlantingDate(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base tabular-nums"
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-[#261E16]" htmlFor="farm-area">
                    {lang === 'ne' ? 'जग्गा' : 'Area'}
                  </label>
                  <input
                    id="farm-area"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={areaValue}
                    onChange={(e) => setAreaValue(e.target.value)}
                    className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base tabular-nums"
                  />
                </div>
                <div className="w-28">
                  <label className="block text-sm font-semibold text-[#261E16]" htmlFor="farm-unit">
                    {lang === 'ne' ? 'एकाइ' : 'Unit'}
                  </label>
                  <select
                    id="farm-unit"
                    value={areaUnit}
                    onChange={(e) => setAreaUnit(e.target.value as 'ropani' | 'kattha' | 'bigha')}
                    className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-2 text-base"
                  >
                    <option value="ropani">{lang === 'ne' ? 'रोपनी' : 'Ropani'}</option>
                    <option value="kattha">{lang === 'ne' ? 'कठ्ठा' : 'Kattha'}</option>
                    <option value="bigha">{lang === 'ne' ? 'बिघा' : 'Bigha'}</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-xl bg-[#236B38] px-4 text-base font-bold text-white hover:bg-[#1B542C]"
            >
              {lang === 'ne' ? 'खेती तालिका बनाउनुहोस् / अद्यावधिक गर्नुहोस्' : 'Create / Update Timeline'}
            </button>
          </form>

          {farmPlan && (
            <div className="leaf-corner border border-[#E1DBC9] bg-white p-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-[#261E16]">
                  {selectedPlant.name[lang]} · {selectedDistrict.name[lang]}
                </h3>
                <span className="text-xs text-[#5A4D40] tabular-nums">
                  {farmPlan.areaValue} {farmPlan.areaUnit} · {farmPlan.plantingDate}
                </span>
              </div>
              <div className="divide-y divide-[#EDE8DA]">
                {timelineItems.map((item) => (
                  <button
                    key={item.dayOffset}
                    type="button"
                    onClick={() => toggleTask(item.dayOffset)}
                    className="flex w-full items-start gap-3 py-3 text-left hover:bg-[#F7F5EE]/70 rounded-lg px-1"
                  >
                    {item.done ? (
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#236B38]" />
                    ) : (
                      <Circle className="mt-0.5 h-6 w-6 shrink-0 text-[#B7B09E]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`font-bold ${item.done ? 'line-through text-[#7A7065]' : 'text-[#261E16]'}`}>
                        {item.title[lang]}
                      </p>
                      <p className="text-sm text-[#5A4D40]">{item.detail[lang]}</p>
                      <p className="mt-0.5 text-xs text-[#7A4B2A] tabular-nums">
                        {catLabel(item.category)} · {lang === 'ne' ? `दिन ${item.dayOffset}` : `Day ${item.dayOffset}`} · {item.dueDate}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <SourceLine meta={selectedPlant} lang={lang} className="mt-3" />
            </div>
          )}
        </section>

        {/* Expense & Income Diary */}
        <section className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
              <Wallet className="h-5 w-5 text-[#236B38]" />
              <span>{lang === 'ne' ? 'खर्च र आम्दानी खाता' : 'Expense & Income Diary'}</span>
            </h2>
            <p className="mt-0.5 text-sm text-[#5A4D40]">
              {lang === 'ne' ? 'सबै हिसाब तपाईंको फोनमै सुरक्षित रहन्छ।' : 'Saved locally on your device.'}
            </p>
          </div>

          {/* Summary Row */}
          <div className="grid grid-cols-3 gap-2.5 tabular-nums">
            <div className="rounded-xl bg-[#F2EAE0] p-3">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'खर्च' : 'Expense'}</p>
              <p className="mt-0.5 text-base font-bold text-[#7A4B2A] sm:text-lg">{formatNpr(totals.expense)}</p>
            </div>
            <div className="rounded-xl bg-[#EDF3EA] p-3">
              <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'आम्दानी' : 'Income'}</p>
              <p className="mt-0.5 text-base font-bold text-[#1B542C] sm:text-lg">{formatNpr(totals.income)}</p>
            </div>
            <div className={`rounded-xl p-3 ${totals.profit >= 0 ? 'bg-[#E2EFE0]' : 'bg-[#FEF2F2]'}`}>
              <p className="text-xs text-[#5A4D40]">
                {totals.profit >= 0
                  ? lang === 'ne'
                    ? 'नाफा'
                    : 'Profit'
                  : lang === 'ne'
                  ? 'नोक्सान'
                  : 'Loss'}
              </p>
              <p className={`mt-0.5 text-base font-bold sm:text-lg ${totals.profit >= 0 ? 'text-[#1B542C]' : 'text-[#B42318]'}`}>
                {formatNpr(Math.abs(totals.profit))}
              </p>
            </div>
          </div>

          {/* Add Entry */}
          <form onSubmit={addLedgerEntry} className="space-y-3 border-t border-[#EDE8DA] pt-4">
            <div className="flex gap-1 rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] p-1">
              <button
                type="button"
                onClick={() => setEntryType('expense')}
                className={`min-h-[42px] flex-1 rounded-lg text-sm font-bold ${
                  entryType === 'expense' ? 'bg-[#7A4B2A] text-white' : 'text-[#5A4D40]'
                }`}
              >
                {lang === 'ne' ? 'खर्च (-)' : 'Expense (-)'}
              </button>
              <button
                type="button"
                onClick={() => setEntryType('income')}
                className={`min-h-[42px] flex-1 rounded-lg text-sm font-bold ${
                  entryType === 'income' ? 'bg-[#236B38] text-white' : 'text-[#5A4D40]'
                }`}
              >
                {lang === 'ne' ? 'आम्दानी (+)' : 'Income (+)'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={entryLabel}
                onChange={(e) => setEntryLabel(e.target.value)}
                placeholder={lang === 'ne' ? 'विवरण (जस्तै: बीउ / तरकारी बिक्री)' : 'Item (e.g. Seeds / Sales)'}
                className="sm:col-span-2 min-h-[46px] rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base"
              />
              <input
                type="number"
                min="1"
                value={entryAmount}
                onChange={(e) => setEntryAmount(e.target.value)}
                placeholder={lang === 'ne' ? 'रुपैयाँ' : 'Rs'}
                className="min-h-[46px] rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-base tabular-nums"
              />
            </div>

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#236B38] text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>{lang === 'ne' ? 'खातामा थप्नुहोस्' : 'Add Entry'}</span>
            </button>
          </form>

          {/* List */}
          <div className="divide-y divide-[#EDE8DA]">
            {ledger.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#5A4D40]">
                {lang === 'ne' ? 'अहिलेसम्म कुनै खर्च वा आम्दानी टिपिएको छैन।' : 'No entries recorded yet.'}
              </p>
            ) : (
              ledger.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#261E16] truncate">{item.label}</p>
                    <p className="text-xs text-[#5A4D40] tabular-nums">
                      {item.date} · {item.type === 'expense' ? (lang === 'ne' ? 'खर्च' : 'Expense') : lang === 'ne' ? 'आम्दानी' : 'Income'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-bold tabular-nums ${
                        item.type === 'expense' ? 'text-[#7A4B2A]' : 'text-[#1B542C]'
                      }`}
                    >
                      {item.type === 'expense' ? '-' : '+'}
                      {formatNpr(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLedgerEntry(item.id)}
                      aria-label={lang === 'ne' ? 'हटाउनुहोस्' : 'Delete'}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5A4D40] hover:bg-[#FEF2F2] hover:text-[#B42318]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
