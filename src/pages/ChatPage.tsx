import React, { useEffect, useRef, useState } from 'react';
import { Camera, Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import { Lang } from '../data/farmData';
import { ChatMessage, DiagnosisResult, PageId, PipelineProgressState } from '../utils/types';
import { compressImageFile, PipelineStepError, streamPipelineRequest } from '../utils/helpers';
import { ClipboardClasp } from '../components/ClinicIcons';
import { INITIAL_PIPELINE_STATE, PipelineProgress } from '../components/PipelineProgress';
import { PageHeader, PoisoningBanner } from '../components/SharedUI';

interface ChatPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  messages: ChatMessage[];
  onUpdateMessages: (msgs: ChatMessage[]) => void;
  activeDiagnosis: DiagnosisResult | null;
  onNavigate: (page: PageId) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  messages,
  onUpdateMessages,
  activeDiagnosis,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [pipeline, setPipeline] = useState<PipelineProgressState>(INITIAL_PIPELINE_STATE);
  const [attachedImg, setAttachedImg] = useState<{ dataUrl: string; base64: string; mimeType: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleAttachPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setAttachedImg(compressed);
    } catch {
      setError(lang === 'ne' ? 'फोटो जोड्न सकिएन।' : 'Could not attach photo.');
    }
    e.target.value = '';
  };

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setError(
        lang === 'ne'
          ? 'यो ब्राउजरमा आवाजबाट लेख्ने सुविधा छैन। तल बटन थिचेर वा लेखेर सोध्नुहोस्।'
          : 'Voice input is not supported here. Tap a button or type below.'
      );
      return;
    }
    setError('');
    const rec = new SR();
    rec.lang = lang === 'ne' ? 'ne-NP' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript || '';
      if (text) setInput((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text && !attachedImg) return;
    if (loading) return;

    const userMsg: ChatMessage = {
      id: `m-u-${Date.now()}`,
      role: 'user',
      text: text || (lang === 'ne' ? 'कृपया यो फोटो हेर्नुहोस्।' : 'Please check this photo.'),
      imageDataUrl: attachedImg?.dataUrl,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    onUpdateMessages(nextHistory);
    setInput('');
    const payloadImg = attachedImg;
    setAttachedImg(null);
    setError('');
    setPipeline({ ...INITIAL_PIPELINE_STATE });
    setLoading(true);

    try {
      const data = await streamPipelineRequest<{
        reply: string;
        structured?: ChatMessage['structured'];
        isEmergency?: boolean;
        verified?: boolean;
      }>(
        '/api/chat',
        {
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          diagnosisContext: activeDiagnosis
            ? {
                cropName: activeDiagnosis.cropName,
                problemName: activeDiagnosis.problemName,
                severity: activeDiagnosis.severity,
                doToday: activeDiagnosis.doToday,
                allowedPesticideIds: activeDiagnosis.unsure ? [] : activeDiagnosis.allowedPesticideIds,
              }
            : null,
          imageBase64: payloadImg?.base64 || '',
          mimeType: payloadImg?.mimeType || '',
          lang,
        },
        (step, status) => {
          setPipeline((prev) => ({
            ...prev,
            [step]: status,
            ...(status === 'failed' ? { failedStep: step } : {}),
          }));
        }
      );

      const aiMsg: ChatMessage = {
        id: `m-a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        structured: data.structured,
        verified: Boolean(data.verified),
        timestamp: new Date().toISOString(),
        isEmergency: Boolean(data.isEmergency),
      };
      onUpdateMessages([...nextHistory, aiMsg]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : lang === 'ne'
          ? 'जाँच नभएको जवाफ देखाइएन।'
          : 'No unchecked answer shown.';
      const failedStep = err instanceof PipelineStepError ? err.step : 'diagnose';
      setPipeline((prev) => ({
        ...prev,
        [failedStep]: 'failed',
        failedStep,
        errorMessage: msg,
      }));
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Large prescription-based cross-question tap buttons
  const crossQuestions =
    lang === 'ne'
      ? [
          'पानी पर्‍यो भने?',
          'कति दिनपछि टिप्ने?',
          'घरेलु उपाय छ?',
          'फेरि कहिले छर्ने?',
          'अरू बोटमा सर्छ?',
          'पानी आज दिने कि नदिने?',
        ]
      : [
          'What if it rains?',
          'When can I harvest?',
          'Is there a natural option?',
          'When should I spray again?',
          'Will it spread to other plants?',
          'Should I water today?',
        ];

  const latestAiText = [...messages].reverse().find((m) => m.role === 'assistant')?.text || '';

  return (
    <div className="space-y-4">
      <PageHeader
        title={lang === 'ne' ? 'क्लिनिक परामर्श (क्रस-प्रश्न)' : 'Clinic Cross-Questions'}
        subtitle={
          lang === 'ne'
            ? 'हरेक जवाफ छोटो र सरल: के भयो · अब के गर्ने · के नगर्ने'
            : 'Short 3-part answers: What happened · What to do · What not to do'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() =>
          onReadAloud(
            latestAiText ||
              (lang === 'ne'
                ? 'तलका बटन थिचेर प्रश्न सोध्नुहोस् जस्तै पानी पर्‍यो भने, कति दिनपछि टिप्ने, वा घरेलु उपाय छ?'
                : 'Tap a quick clinic question button below or speak and type your question.')
          )
        }
      />

      {/* Always visible Prescription Clipboard Header (never a blank screen!) */}
      <div className="overflow-hidden rounded-2xl clinic-slip">
        <ClipboardClasp
          title={
            activeDiagnosis
              ? lang === 'ne'
                ? `अघिल्लो जाँच: ${activeDiagnosis.cropName} — ${activeDiagnosis.problemName}`
                : `Active Check-up: ${activeDiagnosis.cropName} — ${activeDiagnosis.problemName}`
              : lang === 'ne'
              ? 'गाउँको बिरुवा क्लिनिक · सोधपुछ डेस्क'
              : 'Village Plant Clinic · Question Desk'
          }
        />
        <div className="p-4 space-y-3">
          {!activeDiagnosis && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5A4D40]">
              <span>
                {lang === 'ne'
                  ? 'अहिले अघिल्लो जाँच छैन। राम्रो सल्लाहको लागि पहिले बिरुवा जाँच गर्नुहोस्।'
                  : 'No active check-up yet. Start a plant check-up for tailored guidance.'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('diagnose')}
                className="min-h-[40px] rounded-lg bg-[#216835] px-3 text-sm font-bold text-white"
              >
                {lang === 'ne' ? 'बिरुवा जाँच' : 'Plant Check-up'}
              </button>
            </div>
          )}

          {/* Large Cross-Question Tap Buttons */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {crossQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="min-h-[50px] rounded-xl border-2 border-[#DCD5C0] bg-white px-3 py-2 text-left text-sm font-bold text-[#184E27] hover:border-[#216835] hover:bg-[#ECF3E8] active:scale-[0.99]"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Consultation Transcript (3-part answer slips) */}
      {messages.length > 0 && (
        <div className="space-y-3 max-h-[46vh] overflow-y-auto pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'user' ? (
                <div className="max-w-[85%] rounded-2xl bg-[#216835] px-4 py-3 text-base font-medium text-white">
                  {m.imageDataUrl && (
                    <img
                      src={m.imageDataUrl}
                      alt={lang === 'ne' ? 'जोडिएको फोटो' : 'Attached photo'}
                      className="mb-2 max-h-40 rounded-xl object-cover"
                    />
                  )}
                  <p>{m.text}</p>
                </div>
              ) : m.isEmergency ? (
                <div className="w-full max-w-xl">
                  <PoisoningBanner lang={lang} message={m.text} />
                </div>
              ) : (
                <div className="w-full max-w-xl rounded-2xl border border-[#CBBFA6] bg-[#FFFCF4] p-4 space-y-2 shadow-sm">
                  {m.structured ? (
                    <>
                      {m.structured.unsure && (
                        <p className="text-xs font-bold text-[#9A3412]">
                          {lang === 'ne' ? 'पक्का भएन — रासायनिक विषादी दिइएको छैन' : 'Not certain — no chemical recommended'}
                        </p>
                      )}
                      <p className="text-sm text-[#261E16]">
                        <strong className="text-[#184E27]">{lang === 'ne' ? 'के भयो:' : 'What happened:'}</strong>{' '}
                        {m.structured.whatHappened}
                      </p>
                      <p className="text-sm text-[#261E16]">
                        <strong className="text-[#216835]">{lang === 'ne' ? 'अब के गर्ने:' : 'What to do:'}</strong>{' '}
                        {m.structured.whatToDo}
                      </p>
                      <p className="text-sm text-[#7C2D12]">
                        <strong className="text-[#9A3412]">{lang === 'ne' ? 'के नगर्ने:' : 'What NOT to do:'}</strong>{' '}
                        {m.structured.whatNotToDo}
                      </p>
                      {m.verified && (
                        <p className="text-[11px] font-semibold text-[#5A4D40]">
                          {lang === 'ne' ? 'जाँच → रुजु → सरल भाषा' : 'Diagnose → Check → Simple Nepali'}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="whitespace-pre-wrap text-sm text-[#261E16]">{m.text}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => onReadAloud(m.text)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#ECF3E8] px-2.5 text-xs font-bold text-[#184E27]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{lang === 'ne' ? 'सुन्नुहोस्' : 'Listen'}</span>
                  </button>
                </div>
              )}
            </div>
          ))}
          {loading && <PipelineProgress lang={lang} state={pipeline} />}
          <div ref={endRef} />
        </div>
      )}

      {attachedImg && (
        <div className="flex items-center gap-3 rounded-xl border border-[#DCD5C0] bg-[#ECF3E8] p-2.5">
          <img src={attachedImg.dataUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
          <p className="flex-1 text-sm font-medium text-[#184E27]">
            {lang === 'ne' ? 'फोटो जोडियो' : 'Photo attached'}
          </p>
          <button
            type="button"
            onClick={() => setAttachedImg(null)}
            aria-label={lang === 'ne' ? 'हटाउनुहोस्' : 'Remove'}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5A4D40]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {!loading && pipeline.failedStep && (
        <PipelineProgress lang={lang} state={pipeline} />
      )}

      {!loading && !pipeline.failedStep && error && (
        <p role="alert" className="rounded-xl bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">
          {error}
        </p>
      )}

      {/* Composer: Photo + Voice Mic + Text + Visible Send Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-end gap-2 rounded-2xl border border-[#CBBFA6] bg-white p-2.5"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleAttachPhoto}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label={lang === 'ne' ? 'फोटो जोड्नुहोस्' : 'Attach photo'}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#ECF3E8] text-[#184E27]"
        >
          <Camera className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={toggleVoice}
          aria-label={listening ? (lang === 'ne' ? 'माइक रोक्नुहोस्' : 'Stop mic') : lang === 'ne' ? 'बोलेर सोध्नुहोस्' : 'Voice input'}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            listening ? 'bg-[#B42318] text-white' : 'bg-[#EFE6D8] text-[#7A4B2A]'
          }`}
        >
          {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>

        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder={
            listening
              ? lang === 'ne'
                ? 'बोल्नुहोस्...'
                : 'Listening...'
              : lang === 'ne'
              ? 'अरू प्रश्न लेख्नुहोस्...'
              : 'Type another question...'
          }
          className="max-h-28 min-h-[48px] flex-1 resize-none rounded-xl border border-transparent bg-[#F6F3E8] px-3.5 py-2.5 text-base text-[#261E16] focus:border-[#216835] focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || (!input.trim() && !attachedImg)}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span>{lang === 'ne' ? 'पठाउनुहोस्' : 'Send'}</span>
        </button>
      </form>
    </div>
  );
};
