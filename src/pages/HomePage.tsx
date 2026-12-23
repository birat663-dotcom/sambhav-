import React from 'react';
import {
  BookOpen,
  Calculator,
  Camera,
  CloudSun,
  FlaskConical,
  HelpCircle,
  History,
  Info,
  Landmark,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  Sprout,
  Store,
  Tractor,
} from 'lucide-react';
import { DAILY_TIPS, HERO_IMAGE_URL, Lang } from '../data/farmData';
import { DiagnosisResult, PageId } from '../utils/types';
import { daysFromToday } from '../utils/helpers';
import { ClipboardClasp } from '../components/ClinicIcons';
import { PWAInstallButton, ReadAloudButton, SourceLine } from '../components/SharedUI';

interface HomePageProps {
  lang: Lang;
  onNavigate: (page: PageId) => void;
  onOpenFollowUp: (diag: DiagnosisResult) => void;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  history: DiagnosisResult[];
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  onNavigate,
  onOpenFollowUp,
  isSpeaking,
  onReadAloud,
  history,
}) => {
  const tipIndex = new Date().getDate() % DAILY_TIPS.length;
  const todayTip = DAILY_TIPS[tipIndex];

  // Check if any saved prescription is due for 3-7 day follow-up
  const dueFollowUp = history.find((h) => {
    if (h.followUp) return false;
    const elapsed = -daysFromToday(h.dateLabel);
    return elapsed >= 3 && elapsed <= 14;
  });

  const mainActions: Array<{
    id: PageId;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    tone: string;
  }> = [
    {
      id: 'diagnose',
      title: lang === 'ne' ? 'बिरुवा जाँच' : 'Plant Check-up',
      subtitle: lang === 'ne' ? 'फोटो + ५ सरल प्रश्न → सल्लाह' : 'Photo + 5 questions → Guidance',
      icon: Camera,
      tone: 'bg-[#216835] text-white hover:bg-[#184E27]',
    },
    {
      id: 'plants',
      title: lang === 'ne' ? 'बिरुवाहरू' : 'Plants Guide',
      subtitle: lang === 'ne' ? 'बीउ, पानी, मल, रोग (अफलाइन)' : 'Seeds, water, fertiliser (offline)',
      icon: Sprout,
      tone: 'bg-[#FFFCF4] text-[#261E16] border border-[#DCD5C0] hover:bg-[#ECF3E8]',
    },
    {
      id: 'recipes',
      title: lang === 'ne' ? 'घरेलु विषादी' : 'Natural Pesticides',
      subtitle: lang === 'ne' ? 'झोलमल र नीम विधि (अफलाइन)' : 'Jholmal & neem recipes (offline)',
      icon: FlaskConical,
      tone: 'bg-[#FFFCF4] text-[#261E16] border border-[#DCD5C0] hover:bg-[#ECF3E8]',
    },
    {
      id: 'farm',
      title: lang === 'ne' ? 'मेरो खेती' : 'My Farm',
      subtitle: lang === 'ne' ? 'तालिका र आम्दानी-खर्च' : 'Timeline & profit diary',
      icon: Tractor,
      tone: 'bg-[#FFFCF4] text-[#261E16] border border-[#DCD5C0] hover:bg-[#ECF3E8]',
    },
    {
      id: 'weather',
      title: lang === 'ne' ? 'मौसम र सल्लाह' : 'Weather & Spray',
      subtitle: lang === 'ne' ? 'लाइभ मौसम र वर्षा सल्लाह' : 'Live forecast & spray advice',
      icon: CloudSun,
      tone: 'bg-[#FFFCF4] text-[#261E16] border border-[#DCD5C0] hover:bg-[#ECF3E8]',
    },
    {
      id: 'chat',
      title: lang === 'ne' ? 'क्लिनिक सोधपुछ' : 'Ask Clinic',
      subtitle: lang === 'ne' ? 'जाँचपछिका क्रस-प्रश्न र आवाज' : 'Follow-up questions & voice',
      icon: MessageCircle,
      tone: 'bg-[#EFE6D8] text-[#261E16] border border-[#D8C9B2] hover:bg-[#E7DAC6]',
    },
  ];

  const readText =
    lang === 'ne'
      ? `गाउँको बिरुवा क्लिनिकमा स्वागत छ। आजको सल्लाह: ${todayTip.ne} बिरुवा जाँच थिचेर फोटो र ५ सरल प्रश्नबाट सुरक्षित सल्लाह लिनुहोस्।`
      : `Welcome to the Village Plant Clinic. Today's tip: ${todayTip.en}. Tap Plant Check-up to get safe plant guidance.`;

  return (
    <div className="space-y-6">
      {/* Village Plant Clinic Hero Card */}
      <section className="overflow-hidden rounded-2xl border border-[#CBBFA6] bg-[#FFFCF4]">
        <div className="relative">
          <img
            src={HERO_IMAGE_URL}
            alt={lang === 'ne' ? 'नेपालको हरियो पहाडी खेतबारी' : 'Green terraced farm in Nepal hills'}
            referrerPolicy="no-referrer"
            className="h-52 w-full object-cover sm:h-64 lg:h-72"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#162D1C]/88 via-[#162D1C]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
            <div className="max-w-xl text-white">
              <p className="text-xs font-semibold text-[#D6E8CE]">
                {lang === 'ne' ? 'गाउँको बिरुवा क्लिनिक · नेपाली किसानका लागि' : 'Village Plant Clinic · For Nepali Farmers'}
              </p>
              <h1 className="mt-1 text-2xl font-bold leading-snug sm:text-4xl">
                {lang === 'ne' ? 'बिरुवा जाँच र खेती सल्लाह' : 'Plant Check-up & Farm Advice'}
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              <ReadAloudButton
                lang={lang}
                isSpeaking={isSpeaking}
                onClick={() => onReadAloud(readText)}
              />
              <PWAInstallButton lang={lang} />
            </div>
          </div>
        </div>
      </section>

      {/* 3–7 Day Follow-up Reminder Banner */}
      {dueFollowUp && (
        <section className="overflow-hidden rounded-2xl clinic-slip">
          <ClipboardClasp title={lang === 'ne' ? '३–७ दिन फलो-अप सम्झना' : '3–7 Day Follow-Up Due'} />
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-bold text-[#261E16]">
                {dueFollowUp.cropName} — {dueFollowUp.problemName}
              </p>
              <p className="text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? `पहिले जाँच मिति: ${dueFollowUp.dateLabel}। अब नयाँ फोटो खिचेर पहिलेभन्दा राम्रो भयो कि हेर्नुहोस्।`
                  : `Checked on ${dueFollowUp.dateLabel}. Upload a new photo to compare progress.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenFollowUp(dueFollowUp)}
              className="min-h-[44px] rounded-xl bg-[#7B5130] px-4 text-sm font-bold text-white"
            >
              {lang === 'ne' ? 'फलो-अप तुलना गर्नुहोस्' : 'Compare Photos'}
            </button>
          </div>
        </section>
      )}

      {/* Today's Farming Tip */}
      <section className="leaf-corner-soft border border-[#D4E2CF] bg-[#ECF3E8] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#216835] text-white">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#184E27]">
              {lang === 'ne' ? 'आजको क्लिनिक सल्लाह' : "Today's Clinic Tip"}
            </p>
            <p className="mt-1 text-base font-medium leading-relaxed text-[#261E16]">
              {todayTip[lang]}
            </p>
            <SourceLine meta={todayTip} lang={lang} className="mt-1.5" />
          </div>
        </div>
      </section>

      {/* 6 Big Primary Action Buttons */}
      <section aria-label={lang === 'ne' ? 'मुख्य सेवाहरू' : 'Main Services'}>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {mainActions.map((item) => {
            const Icon = item.icon;
            const isPrimary = item.id === 'diagnose';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[104px] w-full items-center gap-4 leaf-corner p-5 text-left transition-transform duration-150 active:scale-[0.99] ${item.tone}`}
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                    isPrimary ? 'bg-white/20 text-white' : 'bg-[#ECF3E8] text-[#216835]'
                  }`}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-lg font-bold leading-snug sm:text-xl">{item.title}</div>
                  <div className={`mt-1 text-sm ${isPrimary ? 'text-[#E3F1E5]' : 'text-[#5A4D40]'}`}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* किसान बजार (Farmer & Buyer Marketplace) Entry Card */}
      <section>
        <button
          type="button"
          onClick={() => onNavigate('bazar')}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-[#CBBFA6] bg-[#F7EEE4] p-4 sm:p-5 text-left hover:bg-[#EFE2D2] transition-colors"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#7B5130] text-white">
              <Store className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold text-[#261E16]">
                {lang === 'ne' ? 'किसान बजार (सिधै किनबेच र च्याट)' : 'Kisan Bazar (Direct Market & Chat)'}
              </p>
              <p className="text-sm text-[#5C3A20]">
                {lang === 'ne'
                  ? 'बाली बिक्रीमा राख्नुहोस्, खरिद माग खोज्नुहोस् र निजी कुराकानी गर्नुहोस् (Google लगइन आवश्यक)'
                  : 'Sell crops, post buyer needs, and chat privately (Google sign-in required)'}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-xl bg-[#7B5130] px-4 py-2 text-sm font-bold text-white hidden sm:inline-block">
            {lang === 'ne' ? 'खोल्नुहोस्' : 'Open'}
          </span>
        </button>
      </section>

      {/* More Useful Tools */}
      <section className="border-t border-[#DCD5C0] pt-5 space-y-3">
        <h2 className="text-base font-bold text-[#261E16]">
          {lang === 'ne' ? 'उपयोगी सेवा र मार्गदर्शन' : 'Helpful Services & Guides'}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { id: 'alerts' as PageId, label: lang === 'ne' ? 'जिल्ला रोग सूचना' : 'District Alerts', icon: Megaphone },
            { id: 'calculators' as PageId, label: lang === 'ne' ? 'हिसाबकिताब' : 'Calculators', icon: Calculator },
            { id: 'schemes' as PageId, label: lang === 'ne' ? 'सरकारी योजना' : 'Schemes', icon: Landmark },
            { id: 'safety' as PageId, label: lang === 'ne' ? 'सुरक्षित छर्ने गाइड' : 'Safe Spraying', icon: ShieldCheck },
            { id: 'help' as PageId, label: lang === 'ne' ? 'सहायता मार्गदर्शन' : 'Help Guide', icon: HelpCircle },
            {
              id: 'history' as PageId,
              label: lang === 'ne' ? `जाँच इतिहास (${history.length})` : `History (${history.length})`,
              icon: History,
            },
            { id: 'about' as PageId, label: lang === 'ne' ? 'एपको बारेमा' : 'About App', icon: Info },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] px-3 py-3 text-center text-sm font-semibold text-[#261E16] hover:bg-[#ECF3E8]"
              >
                <Icon className="h-5 w-5 text-[#216835]" />
                <span className="leading-tight">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
