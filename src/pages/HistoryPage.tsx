import React from 'react';
import { Camera, MessageCircle, Trash2 } from 'lucide-react';
import { Lang } from '../data/farmData';
import { DiagnosisResult, PageId } from '../utils/types';
import { PageHeader } from '../components/SharedUI';

interface HistoryPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  history: DiagnosisResult[];
  onDelete: (id: string) => void;
  onOpenChat: (diag: DiagnosisResult) => void;
  onOpenFollowUp: (diag: DiagnosisResult) => void;
  onNavigate: (page: PageId) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  history,
  onDelete,
  onOpenChat,
  onOpenFollowUp,
  onNavigate,
}) => (
  <div className="space-y-5">
    <PageHeader
      title={lang === 'ne' ? 'पुरानो जाँच इतिहास' : 'Saved Check-ups'}
      subtitle={
        lang === 'ne'
          ? 'पुराना बिरुवा जाँच हेर्नुहोस् र ३–७ दिनपछिको फलो-अप गर्नुहोस्'
          : 'Review saved check-ups and run 3–7 day follow-up comparisons'
      }
      lang={lang}
      isSpeaking={isSpeaking}
      onReadAloud={() =>
        onReadAloud(
          history.length > 0
            ? lang === 'ne'
              ? `तपाईंसँग ${history.length} वटा पुराना जाँच सुरक्षित छन्।`
              : `You have ${history.length} saved check-ups.`
            : lang === 'ne'
            ? 'अहिलेसम्म कुनै जाँच सुरक्षित छैन।'
            : 'No saved check-ups yet.'
        )
      }
    />

    {history.length === 0 ? (
      <div className="leaf-corner border border-[#DCD5C0] bg-[#FFFCF4] p-8 text-center space-y-4">
        <p className="text-base text-[#5A4D40]">
          {lang === 'ne' ? 'अहिलेसम्म कुनै बिरुवा जाँच गरिएको छैन।' : 'No plant check-ups saved yet.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('diagnose')}
          className="min-h-[48px] rounded-xl bg-[#216835] px-6 text-sm font-bold text-white"
        >
          {lang === 'ne' ? 'पहिलो बिरुवा जाँच गर्नुहोस्' : 'Start Plant Check-up'}
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {history.map((item) => (
          <div key={item.id} className="leaf-corner border border-[#CBBFA6] bg-[#FFFCF4] p-4 space-y-3">
            <div className="flex gap-3">
              {item.photoDataUrl && (
                <img
                  src={item.photoDataUrl}
                  alt={item.cropName}
                  className="h-20 w-20 shrink-0 rounded-xl object-cover border border-[#CBBFA6]"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#7A4B2A] tabular-nums">
                  {item.dateLabel} ·{' '}
                  <span className={item.unsure ? 'font-bold text-[#9A3412]' : 'font-semibold text-[#184E27]'}>
                    {item.unsure
                      ? lang === 'ne'
                        ? 'पक्का भएन'
                        : 'Not certain'
                      : item.checkerAgreed
                      ? lang === 'ne'
                        ? 'रुजु भएको'
                        : 'Verified'
                      : lang === 'ne'
                      ? 'जाँच'
                      : 'Checked'}
                  </span>
                </p>
                <h2 className="text-lg font-bold text-[#261E16] truncate">
                  {item.unsure ? (lang === 'ne' ? 'पक्का भएन' : 'Not certain') : item.problemName}
                </h2>
                <p className="text-sm text-[#184E27]">{item.cropName}</p>
                {item.followUp && (
                  <p className="mt-0.5 text-xs font-bold text-[#7B5130]">
                    {lang === 'ne' ? 'फलो-अप गरिएको छ' : 'Follow-up completed'}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenFollowUp(item)}
                className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7B5130] px-3 text-xs font-bold text-white"
              >
                <Camera className="h-4 w-4" />
                <span>{lang === 'ne' ? 'फलो-अप' : 'Follow-up'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenChat(item)}
                className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ECF3E8] px-3 text-xs font-bold text-[#184E27]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{lang === 'ne' ? 'क्रस-प्रश्न' : 'Questions'}</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={lang === 'ne' ? 'हटाउनुहोस्' : 'Delete'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD5C0] text-[#5A4D40] hover:bg-[#FEF2F2] hover:text-[#B42318]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
