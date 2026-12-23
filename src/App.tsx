import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Camera,
  CloudSun,
  FlaskConical,
  HelpCircle,
  History,
  Home,
  Info,
  Landmark,
  Megaphone,
  Menu,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Store,
  Tractor,
  WifiOff,
  X,
} from 'lucide-react';
import { Lang } from './data/farmData';
import {
  ChatMessage,
  DiagnosisResult,
  FarmPlan,
  LedgerEntry,
  PageId,
  UserDistrictAlert,
} from './utils/types';
import { loadLocal, saveLocal, speakText, stopSpeaking } from './utils/helpers';
import { useOnlineStatus } from './hooks/usePWA';
import { PWAInstallButton } from './components/SharedUI';

import { HomePage } from './pages/HomePage';
import { DiagnosePage } from './pages/DiagnosePage';
import { PlantsPage } from './pages/PlantsPage';
import { RecipesPage } from './pages/RecipesPage';
import { FarmPage } from './pages/FarmPage';
import { DistrictAlertsPage } from './pages/DistrictAlertsPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { MarketWeatherPage } from './pages/MarketWeatherPage';
import { SchemesPage } from './pages/SchemesPage';
import { ChatPage } from './pages/ChatPage';
import { HelpPage } from './pages/HelpPage';
import { SafetyPage } from './pages/SafetyPage';
import { HistoryPage } from './pages/HistoryPage';
import { AboutPage } from './pages/AboutPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { AdminPage } from './pages/AdminPage';
import { useAuth } from './contexts/AuthContext';

export default function App() {
  const isOnline = useOnlineStatus();
  const { isAdmin } = useAuth();

  const [lang, setLang] = useState<Lang>(() => loadLocal<Lang>('krishiai_lang', 'ne'));
  const [page, setPage] = useState<PageId>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [diagnoseMode, setDiagnoseMode] = useState<'new' | 'followup'>('new');

  const [history, setHistory] = useState<DiagnosisResult[]>(() =>
    loadLocal<DiagnosisResult[]>('krishiai_history', [])
  );
  const [activeDiagnosis, setActiveDiagnosis] = useState<DiagnosisResult | null>(
    () => history[0] || null
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadLocal<ChatMessage[]>('krishiai_chat', [])
  );
  const [farmPlan, setFarmPlan] = useState<FarmPlan | null>(() =>
    loadLocal<FarmPlan | null>('krishiai_farm_plan', null)
  );
  const [ledger, setLedger] = useState<LedgerEntry[]>(() =>
    loadLocal<LedgerEntry[]>('krishiai_ledger', [])
  );
  const [userAlerts, setUserAlerts] = useState<UserDistrictAlert[]>(() =>
    loadLocal<UserDistrictAlert[]>('krishiai_user_alerts', [])
  );

  useEffect(() => {
    saveLocal('krishiai_lang', lang);
    document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
  }, [lang]);

  useEffect(() => {
    saveLocal('krishiai_history', history.slice(0, 20));
  }, [history]);

  useEffect(() => {
    saveLocal('krishiai_chat', messages.slice(-40));
  }, [messages]);

  useEffect(() => {
    saveLocal('krishiai_farm_plan', farmPlan);
  }, [farmPlan]);

  useEffect(() => {
    saveLocal('krishiai_ledger', ledger);
  }, [ledger]);

  useEffect(() => {
    saveLocal('krishiai_user_alerts', userAlerts.slice(0, 30));
  }, [userAlerts]);

  const handleNavigate = (nextPage: PageId) => {
    stopSpeaking();
    setIsSpeaking(false);
    if (nextPage === 'diagnose') setDiagnoseMode('new');
    setPage(nextPage);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReadAloud = (text: string) => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const ok = speakText(text, lang, () => setIsSpeaking(false));
    setIsSpeaking(ok);
  };

  const handleSaveDiagnosis = (diag: DiagnosisResult) => {
    setActiveDiagnosis(diag);
    setHistory((prev) => [diag, ...prev.filter((d) => d.id !== diag.id)].slice(0, 20));
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((d) => d.id !== id));
    if (activeDiagnosis?.id === id) setActiveDiagnosis(null);
  };

  const handleOpenChatWithDiagnosis = (diag: DiagnosisResult) => {
    setActiveDiagnosis(diag);
    handleNavigate('chat');
  };

  const handleOpenFollowUp = (diag: DiagnosisResult) => {
    setActiveDiagnosis(diag);
    setDiagnoseMode('followup');
    setPage('diagnose');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const desktopLinks: Array<{ id: PageId; label: string }> = [
    { id: 'home', label: lang === 'ne' ? 'क्लिनिक गृह' : 'Clinic' },
    { id: 'diagnose', label: lang === 'ne' ? 'बिरुवा जाँच' : 'Check-up' },
    { id: 'bazar', label: lang === 'ne' ? 'किसान बजार' : 'Market' },
    { id: 'weather', label: lang === 'ne' ? 'मौसम' : 'Weather' },
    { id: 'plants', label: lang === 'ne' ? 'बिरुवाहरू' : 'Plants' },
  ];

  const mobileTabs: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: lang === 'ne' ? 'क्लिनिक' : 'Clinic', icon: Home },
    { id: 'diagnose', label: lang === 'ne' ? 'जाँच' : 'Check-up', icon: Camera },
    { id: 'bazar', label: lang === 'ne' ? 'बजार' : 'Market', icon: Store },
    { id: 'plants', label: lang === 'ne' ? 'बिरुवा' : 'Plants', icon: Sprout },
  ];

  const moreItems: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'bazar', label: lang === 'ne' ? 'किसान बजार र च्याट' : 'Kisan Bazar & Chat', icon: Store },
    { id: 'alerts', label: lang === 'ne' ? 'जिल्ला रोग सूचना पाटी' : 'District Alert Board', icon: Megaphone },
    { id: 'recipes', label: lang === 'ne' ? 'घरेलु विषादी (अफलाइन)' : 'Natural Pesticides', icon: FlaskConical },
    { id: 'farm', label: lang === 'ne' ? 'मेरो खेती र खाता' : 'My Farm & Diary', icon: Tractor },
    { id: 'weather', label: lang === 'ne' ? 'मौसम र विषादी सल्लाह' : 'Weather & Spray', icon: CloudSun },
    { id: 'chat', label: lang === 'ne' ? 'क्लिनिक क्रस-प्रश्न' : 'Clinic Cross-Questions', icon: MessageCircle },
    { id: 'calculators', label: lang === 'ne' ? 'बीउ, मल र स्प्रे हिसाब' : 'Calculators', icon: Calculator },
    { id: 'schemes', label: lang === 'ne' ? 'सरकारी योजना र बिमा' : 'Schemes & Insurance', icon: Landmark },
    { id: 'safety', label: lang === 'ne' ? 'सुरक्षित विषादी गाइड' : 'Safe Spraying Guide', icon: ShieldCheck },
    { id: 'help', label: lang === 'ne' ? 'सहायता मार्गदर्शन' : 'Help Guidance', icon: HelpCircle },
    { id: 'history', label: lang === 'ne' ? `जाँच इतिहास (${history.length})` : `History (${history.length})`, icon: History },
    { id: 'about', label: lang === 'ne' ? 'एपको बारेमा (निर्णायक)' : 'About (Judges)', icon: Info },
    ...(isAdmin
      ? [{ id: 'admin' as PageId, label: lang === 'ne' ? 'व्यवस्थापक (उजुरी जाँच)' : 'Admin Moderation', icon: ShieldAlert }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#F6F3E8] text-[#261E16] flex flex-col">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCD5C0] bg-[#F6F3E8]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="text-lg font-bold tracking-tight text-[#184E27] whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#216835" />
              <path d="M9 22 C9 14, 15 8, 24 8 C23 17, 17 22, 9 22 Z" fill="#F6F3E8" />
              <path d="M10 21 Q15 16 20 12" stroke="#216835" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
            <span>{lang === 'ne' ? 'KrishiAI: बिरुवा क्लिनिक' : 'KrishiAI Clinic'}</span>
          </button>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[#5A4D40]">
            {desktopLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavigate(link.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  page === link.id
                    ? 'border-[#216835] text-[#184E27]'
                    : 'border-transparent hover:text-[#261E16]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 text-[#5A4D40] hover:text-[#261E16]"
            >
              {lang === 'ne' ? 'थप' : 'More'}
            </button>
          </nav>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setIsSpeaking(false);
              setLang((prev) => (prev === 'ne' ? 'en' : 'ne'));
            }}
            className="min-h-[40px] rounded-xl border border-[#216835]/30 bg-white px-3.5 text-sm font-bold text-[#184E27] whitespace-nowrap shrink-0 hover:bg-[#ECF3E8]"
          >
            {lang === 'ne' ? 'English' : 'नेपाली'}
          </button>
        </div>
      </header>

      {!isOnline && (
        <div
          role="status"
          className="bg-[#7B5130] px-4 py-2 text-center text-sm font-medium text-white flex items-center justify-center gap-2"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'ne'
              ? 'अफलाइन मोड — बिरुवाहरू र घरेलु विषादी विधि खुल्छ।'
              : 'Offline mode — Plants and natural recipes still work.'}
          </span>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:pb-12">
        {page === 'home' && (
          <HomePage
            lang={lang}
            onNavigate={handleNavigate}
            onOpenFollowUp={handleOpenFollowUp}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            history={history}
          />
        )}
        {page === 'diagnose' && (
          <DiagnosePage
            key={`${diagnoseMode}-${activeDiagnosis?.id || 'new'}`}
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            onSaveDiagnosis={handleSaveDiagnosis}
            onOpenChatWithDiagnosis={handleOpenChatWithDiagnosis}
            onNavigate={handleNavigate}
            activeDiagnosis={activeDiagnosis}
            initialMode={diagnoseMode}
          />
        )}
        {page === 'alerts' && (
          <DistrictAlertsPage
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            userAlerts={userAlerts}
            onAddUserAlert={(a) => setUserAlerts((prev) => [a, ...prev])}
          />
        )}
        {page === 'plants' && (
          <PlantsPage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'recipes' && (
          <RecipesPage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'farm' && (
          <FarmPage
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            farmPlan={farmPlan}
            onSavePlan={setFarmPlan}
            ledger={ledger}
            onSaveLedger={setLedger}
          />
        )}
        {page === 'calculators' && (
          <CalculatorsPage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'weather' && (
          <MarketWeatherPage
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            defaultDistrictId={farmPlan?.districtId || 'kathmandu'}
          />
        )}
        {page === 'schemes' && (
          <SchemesPage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'chat' && (
          <ChatPage
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            messages={messages}
            onUpdateMessages={setMessages}
            activeDiagnosis={activeDiagnosis}
            onNavigate={handleNavigate}
          />
        )}
        {page === 'help' && (
          <HelpPage
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            activeDiagnosis={activeDiagnosis}
          />
        )}
        {page === 'safety' && (
          <SafetyPage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'history' && (
          <HistoryPage
            lang={lang}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadAloud}
            history={history}
            onDelete={handleDeleteHistory}
            onOpenChat={handleOpenChatWithDiagnosis}
            onOpenFollowUp={handleOpenFollowUp}
            onNavigate={handleNavigate}
          />
        )}
        {page === 'about' && (
          <AboutPage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'bazar' && (
          <MarketplacePage lang={lang} isSpeaking={isSpeaking} onReadAloud={handleReadAloud} />
        )}
        {page === 'admin' && <AdminPage lang={lang} />}
      </main>

      <footer className="hidden lg:block border-t border-[#DCD5C0] bg-[#EFECE1] py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-[#5A4D40]">
          <p>
            {lang === 'ne'
              ? 'KrishiAI: गाउँको बिरुवा क्लिनिक · नमुना जानकारी प्रमाणित छैन; कृषि प्राविधिकसँग पुष्टि गर्नुहोस्।'
              : 'KrishiAI Village Plant Clinic · Sample entries are not verified; confirm with local agricultural officers.'}
          </p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => handleNavigate('alerts')} className="hover:underline">
              {lang === 'ne' ? 'जिल्ला सूचना' : 'Alerts'}
            </button>
            <button type="button" onClick={() => handleNavigate('safety')} className="hover:underline">
              {lang === 'ne' ? 'सुरक्षित छर्ने गाइड' : 'Safe Spraying'}
            </button>
            <button type="button" onClick={() => handleNavigate('help')} className="hover:underline">
              {lang === 'ne' ? 'सहायता' : 'Help'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label={lang === 'ne' ? 'तलको नेभिगेसन' : 'Bottom navigation'}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#DCD5C0] bg-[#FFFCF4]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = page === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavigate(tab.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                  active ? 'text-[#216835]' : 'text-[#5A4D40]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              menuOpen ? 'text-[#216835]' : 'text-[#5A4D40]'
            }`}
          >
            <Menu className="h-5 w-5" />
            <span>{lang === 'ne' ? 'थप' : 'More'}</span>
          </button>
        </div>
      </nav>

      {/* More Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] lg:items-center lg:p-4">
          <div className="w-full max-w-xl rounded-t-3xl lg:rounded-3xl bg-[#F6F3E8] p-5 pb-8 lg:pb-6 shadow-2xl max-h-[88vh] overflow-y-auto">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#CBBFA6] lg:hidden" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#261E16]">
                {lang === 'ne' ? 'क्लिनिकका सबै सेवाहरू' : 'All Clinic Services'}
              </h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCD5C0] bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex min-h-[54px] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-base font-semibold ${
                      active
                        ? 'border-[#216835] bg-[#ECF3E8] text-[#184E27]'
                        : 'border-[#DCD5C0] bg-white text-[#261E16] hover:bg-[#ECF3E8]'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0 text-[#216835]" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex justify-center">
              <PWAInstallButton lang={lang} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
