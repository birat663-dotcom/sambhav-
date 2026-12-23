import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, HelpCircle, RefreshCw, ShieldAlert } from 'lucide-react';
import { Lang } from '../data/farmData';
import { CheckupAnswers, DiagnosisResult, PageId, PipelineProgressState } from '../utils/types';
import { compressImageFile, PipelineStepError, streamPipelineRequest, todayIso } from '../utils/helpers';
import { CheckupPicture, ClipboardClasp } from '../components/ClinicIcons';
import { INITIAL_PIPELINE_STATE, PipelineProgress } from '../components/PipelineProgress';
import { PrescriptionSlip } from '../components/PrescriptionSlip';
import { PageHeader, PoisoningBanner } from '../components/SharedUI';

interface DiagnosePageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  onSaveDiagnosis: (result: DiagnosisResult) => void;
  onOpenChatWithDiagnosis: (result: DiagnosisResult) => void;
  onNavigate: (page: PageId) => void;
  activeDiagnosis: DiagnosisResult | null;
  initialMode?: 'new' | 'followup';
}

const EMPTY_ANSWERS: CheckupAnswers = {
  part: '',
  sinceWhen: '',
  spread: '',
  rain: '',
  sprayed: '',
};

export const DiagnosePage: React.FC<DiagnosePageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  onSaveDiagnosis,
  onOpenChatWithDiagnosis,
  onNavigate,
  activeDiagnosis,
  initialMode = 'new',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const followUpInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'upload' | 'questions' | 'result' | 'followup'>(() => {
    if (initialMode === 'followup' && activeDiagnosis?.photoDataUrl) return 'followup';
    if (activeDiagnosis) return 'result';
    return 'upload';
  });

  const [previewUrl, setPreviewUrl] = useState<string>(activeDiagnosis?.photoDataUrl || '');
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [answers, setAnswers] = useState<CheckupAnswers>(EMPTY_ANSWERS);
  const [qIndex, setQIndex] = useState(0);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pipeline, setPipeline] = useState<PipelineProgressState>(INITIAL_PIPELINE_STATE);
  const [result, setResult] = useState<DiagnosisResult | null>(activeDiagnosis);

  // Follow-up state
  const [newFollowUrl, setNewFollowUrl] = useState('');
  const [newFollowPayload, setNewFollowPayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [followLoading, setFollowLoading] = useState(false);

  const questions: Array<{
    key: keyof CheckupAnswers;
    title: string;
    options: Array<{ value: string; label: string; icon: string }>;
  }> = [
    {
      key: 'part',
      title: lang === 'ne' ? '१. बिरुवाको कुन भागमा समस्या छ?' : '1. Which part is affected?',
      options: [
        { value: 'leaf', label: lang === 'ne' ? 'पात' : 'Leaf', icon: 'leaf' },
        { value: 'stem', label: lang === 'ne' ? 'डाँठ / काण्ड' : 'Stem', icon: 'stem' },
        { value: 'fruit', label: lang === 'ne' ? 'फल / दाना' : 'Fruit', icon: 'fruit' },
        { value: 'root', label: lang === 'ne' ? 'जरा' : 'Root', icon: 'root' },
        { value: 'flower', label: lang === 'ne' ? 'फूल' : 'Flower', icon: 'flower' },
      ],
    },
    {
      key: 'sinceWhen',
      title: lang === 'ne' ? '२. यो समस्या कहिलेदेखि देखियो?' : '2. Since when did you see it?',
      options: [
        { value: '1_2_days', label: lang === 'ne' ? 'आज / हिजो' : '1–2 days', icon: 'sun' },
        { value: '3_7_days', label: lang === 'ne' ? '३–७ दिन भयो' : '3–7 days', icon: 'fog' },
        { value: 'over_week', label: lang === 'ne' ? '१ हप्ताभन्दा बढी' : 'Over 1 week', icon: 'rain' },
        { value: 'unsure', label: lang === 'ne' ? 'थाहा छैन' : 'Not sure', icon: 'unsure' },
      ],
    },
    {
      key: 'spread',
      title: lang === 'ne' ? '३. खेतको कति भागमा फैलिएको छ?' : '3. How much of the field?',
      options: [
        { value: 'few_plants', label: lang === 'ne' ? '१–२ बोट मात्र' : 'Few plants', icon: 'few_plants' },
        { value: 'small_patch', label: lang === 'ne' ? 'थोरै भागमा' : 'Small patch', icon: 'small_patch' },
        { value: 'half_field', label: lang === 'ne' ? 'आधा खेतमा' : 'Half field', icon: 'half_field' },
        { value: 'most_field', label: lang === 'ne' ? 'धेरैजसो खेतमा' : 'Most of field', icon: 'most_field' },
      ],
    },
    {
      key: 'rain',
      title: lang === 'ne' ? '४. हालसालै पानी वा हुस्सु पर्‍यो?' : '4. Recent rain or heavy fog?',
      options: [
        { value: 'recent', label: lang === 'ne' ? 'आज / हिजो पर्‍यो' : 'Rained today/yesterday', icon: 'rain' },
        { value: 'few_days_ago', label: lang === 'ne' ? '३–४ दिनअघि पर्‍यो' : 'Few days ago', icon: 'rain' },
        { value: 'dry', label: lang === 'ne' ? 'परेन / सुख्खा छ' : 'No rain / dry', icon: 'sun' },
        { value: 'fog_dew', label: lang === 'ne' ? 'हुस्सु / शीत धेरै' : 'Heavy fog/dew', icon: 'fog' },
      ],
    },
    {
      key: 'sprayed',
      title: lang === 'ne' ? '५. पहिले के छर्नुभएको छ?' : '5. What was already sprayed?',
      options: [
        { value: 'none', label: lang === 'ne' ? 'केही छरेको छैन' : 'Nothing yet', icon: 'leaf' },
        { value: 'homemade', label: lang === 'ne' ? 'झोलमल / नीम' : 'Homemade / Neem', icon: 'spray_natural' },
        { value: 'chemical', label: lang === 'ne' ? 'बजारको विषादी' : 'Chemical spray', icon: 'spray_chem' },
        { value: 'unsure', label: lang === 'ne' ? 'थाहा छैन' : 'Not sure', icon: 'unsure' },
      ],
    },
  ];

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed.dataUrl);
      setImagePayload({ base64: compressed.base64, mimeType: compressed.mimeType });
      setAnswers(EMPTY_ANSWERS);
      setQIndex(0);
      setMode('questions');
    } catch {
      setError(lang === 'ne' ? 'फोटो पढ्न सकिएन। अर्को फोटो छान्नुहोस्।' : 'Could not read image.');
    }
    e.target.value = '';
  };

  const runCheckupDiagnosis = async (finalAnswers: CheckupAnswers) => {
    if (!imagePayload) return;
    setLoading(true);
    setError('');
    setPipeline({ ...INITIAL_PIPELINE_STATE });
    try {
      const data = await streamPipelineRequest<Record<string, unknown>>(
        '/api/diagnose',
        {
          imageBase64: imagePayload.base64,
          mimeType: imagePayload.mimeType,
          note: note.trim(),
          lang,
          checkupAnswers: finalAnswers,
        },
        (step, status) => {
          setPipeline((prev) => ({
            ...prev,
            [step]: status,
            ...(status === 'failed' ? { failedStep: step } : {}),
          }));
        }
      );

      const diag: DiagnosisResult = {
        id: `diag-${Date.now()}`,
        timestamp: new Date().toISOString(),
        dateLabel: todayIso(),
        photoDataUrl: previewUrl,
        checkupAnswers: finalAnswers,
        cropName: String(data.cropName || (lang === 'ne' ? 'बाली' : 'Crop')),
        cropId: typeof data.cropId === 'string' && data.cropId ? data.cropId : undefined,
        problemName: String(data.problemName || (lang === 'ne' ? 'पक्का भएन' : 'Not certain')),
        confidence: (['high', 'medium', 'low'].includes(String(data.confidence))
          ? data.confidence
          : 'low') as DiagnosisResult['confidence'],
        severity: (['mild', 'moderate', 'severe', 'unknown'].includes(String(data.severity))
          ? data.severity
          : 'unknown') as DiagnosisResult['severity'],
        unsure: Boolean(data.unsure),
        checkerAgreed: Boolean(data.checkerAgreed),
        checkerNote: typeof data.checkerNote === 'string' ? data.checkerNote : undefined,
        likelyProblems: Array.isArray(data.likelyProblems)
          ? (data.likelyProblems as DiagnosisResult['likelyProblems'])
          : undefined,
        needAnotherPhoto: Boolean(data.needAnotherPhoto),
        photoTip: typeof data.photoTip === 'string' ? data.photoTip : undefined,
        whatHappened: String(data.whatHappened || data.problemName || ''),
        doToday: Array.isArray(data.doToday) ? data.doToday.map(String) : [],
        doNotDo: Array.isArray(data.doNotDo) ? data.doNotDo.map(String) : [],
        prevention: Array.isArray(data.prevention) ? data.prevention.map(String) : [],
        naturalRecipeIds: Array.isArray(data.naturalRecipeIds) ? data.naturalRecipeIds.map(String) : [],
        allowedPesticideIds: Array.isArray(data.allowedPesticideIds) ? data.allowedPesticideIds.map(String) : [],
        extraAdvice: String(data.extraAdvice || ''),
        missingInfoNote: typeof data.missingInfoNote === 'string' ? data.missingInfoNote : undefined,
        isPoisoningEmergency: Boolean(data.isPoisoningEmergency),
        sourceNote: String(data.sourceNote || ''),
      };
      setResult(diag);
      onSaveDiagnosis(diag);
      setMode('result');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : lang === 'ne'
          ? 'जाँच नभएको जवाफ देखाइएन — कृपया फेरि प्रयास गर्नुहोस्।'
          : 'No unchecked answer is shown — please try again.';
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

  const selectAnswer = (key: keyof CheckupAnswers, value: string) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (qIndex < questions.length - 1) {
      setQIndex((prev) => prev + 1);
    } else {
      runCheckupDiagnosis(next);
    }
  };

  const handleFollowUpPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageFile(file);
      setNewFollowUrl(compressed.dataUrl);
      setNewFollowPayload({ base64: compressed.base64, mimeType: compressed.mimeType });
    } catch {
      setError(lang === 'ne' ? 'नयाँ फोटो पढ्न सकिएन।' : 'Could not read new photo.');
    }
    e.target.value = '';
  };

  const runFollowUpCompare = async () => {
    if (!result?.photoDataUrl || !newFollowPayload) return;
    setFollowLoading(true);
    setError('');
    try {
      const oldBase64 = result.photoDataUrl.split(',')[1] || '';
      const resp = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldImageBase64: oldBase64,
          oldMimeType: 'image/jpeg',
          newImageBase64: newFollowPayload.base64,
          newMimeType: newFollowPayload.mimeType,
          cropName: result.cropName,
          problemName: result.problemName,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Server error');

      const updated: DiagnosisResult = {
        ...result,
        followUp: {
          checkedAt: todayIso(),
          newPhotoDataUrl: newFollowUrl,
          status: data.status,
          whatHappened: data.whatHappened,
          whatToDo: data.whatToDo,
          whatNotToDo: data.whatNotToDo,
          seeTechnician: Boolean(data.seeTechnician),
        },
      };
      setResult(updated);
      onSaveDiagnosis(updated);
    } catch (err: unknown) {
      setError(
        lang === 'ne'
          ? `तुलना गर्न सकिएन। (${err instanceof Error ? err.message : ''})`
          : `Could not compare photos. (${err instanceof Error ? err.message : ''})`
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const startNewCheckup = () => {
    setResult(null);
    setPreviewUrl('');
    setImagePayload(null);
    setAnswers(EMPTY_ANSWERS);
    setQIndex(0);
    setNote('');
    setError('');
    setPipeline({ ...INITIAL_PIPELINE_STATE });
    setMode('upload');
  };

  const currentQuestion = questions[qIndex];

  const readScript =
    mode === 'questions'
      ? currentQuestion.title
      : mode === 'result' && result
      ? `${result.cropName}। के भयो: ${result.whatHappened}। अब के गर्ने: ${result.doToday.join('। ')}। के नगर्ने: ${result.doNotDo.join('। ')}`
      : lang === 'ne'
      ? 'गाउँको बिरुवा क्लिनिकको बिरुवा जाँच। पहिले फोटो राख्नुहोस्, त्यसपछि ५ सरल प्रश्नको जवाफ दिनुहोस्, अनि नतिजा र सल्लाह हेर्नुहोस्।'
      : 'Village plant clinic check-up. Upload a photo, answer 5 short picture questions, and see guidance.';

  return (
    <div className="space-y-5">
      <PageHeader
        title={lang === 'ne' ? 'बिरुवा जाँच' : 'Plant Check-up'}
        subtitle={
          lang === 'ne'
            ? 'फोटो → ५ सरल प्रश्न → सल्लाह र फलो-अप'
            : 'Photo → 5 short questions → Advice & follow-up'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readScript)}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoSelect}
        className="hidden"
      />
      <input
        ref={followUpInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFollowUpPhoto}
        className="hidden"
      />

      {/* STEP 1: Upload Photo on Clinic Clipboard */}
      {mode === 'upload' && (
        <div className="mx-auto max-w-xl overflow-hidden rounded-2xl clinic-slip">
          <ClipboardClasp
            title={lang === 'ne' ? 'चरण १: बिरुवाको फोटो खिच्नुहोस्' : 'Step 1: Take a Plant Photo'}
          />
          <div className="p-6 space-y-4 text-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[220px] w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#216835]/50 bg-[#ECF3E8]/70 p-6 hover:bg-[#ECF3E8]"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#216835] text-white">
                <Camera className="h-8 w-8" />
              </div>
              <span className="text-xl font-bold text-[#184E27]">
                {lang === 'ne' ? 'यहाँ थिचेर फोटो राख्नुहोस्' : 'Tap to Take or Upload Photo'}
              </span>
              <span className="max-w-xs text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? 'दिनको उज्यालोमा समस्या देखिएको पात, डाँठ वा फलको नजिकबाट फोटो खिच्नुहोस्।'
                  : 'Capture a sharp daylight close-up of the affected leaf, stem, or fruit.'}
              </span>
            </button>
            <div className="text-left">
              <label htmlFor="clinic-note" className="block text-sm font-semibold text-[#261E16]">
                {lang === 'ne' ? 'थप कुरा (ऐच्छिक)' : 'Short note (optional)'}
              </label>
              <input
                id="clinic-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={lang === 'ne' ? 'जस्तै: पात तलतिर सेतो ढुसी छ' : 'e.g., white fuzz under leaf'}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3.5 text-base"
              />
            </div>
            {error && <p className="text-sm font-semibold text-[#B42318]">{error}</p>}
          </div>
        </div>
      )}

      {/* STEP 2: 5 Guided Picture Questions (one at a time) */}
      {mode === 'questions' && (
        <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl clinic-slip">
          <ClipboardClasp
            title={
              lang === 'ne'
                ? `जाँच प्रश्नावली (${qIndex + 1} / ${questions.length})`
                : `Check-up Question (${qIndex + 1} / ${questions.length})`
            }
          />
          <div className="p-5 sm:p-6 space-y-5">
            {previewUrl && (
              <div className="flex items-center gap-3 border-b border-dashed border-[#CBBFA6] pb-3">
                <img
                  src={previewUrl}
                  alt={lang === 'ne' ? 'बिरुवाको फोटो' : 'Plant photo'}
                  className="h-14 w-14 rounded-xl border border-[#CBBFA6] object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5DFCE]">
                    <div
                      className="h-full rounded-full bg-[#216835] transition-all"
                      style={{ width: `${((qIndex + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] rounded-lg border border-[#CBBFA6] bg-white px-3 text-xs font-semibold text-[#5A4D40]"
                >
                  {lang === 'ne' ? 'फोटो बदल्ने' : 'Change'}
                </button>
              </div>
            )}

            {loading ? (
              <div className="py-8 space-y-4">
                <PipelineProgress lang={lang} state={pipeline} />
                <p className="text-center text-base font-bold text-[#184E27]">
                  {lang === 'ne'
                    ? '३-चरण जाँच चल्दैछ — कृपया केही क्षण पर्खनुहोस्...'
                    : 'Running 3-step verification — please wait...'}
                </p>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-[#261E16] sm:text-2xl">
                  {currentQuestion.title}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {currentQuestion.options.map((opt) => {
                    const chosen = answers[currentQuestion.key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => selectAnswer(currentQuestion.key, opt.value)}
                        className={`flex min-h-[118px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-transform active:scale-[0.98] ${
                          chosen
                            ? 'border-[#216835] bg-[#ECF3E8] text-[#184E27]'
                            : 'border-[#DCD5C0] bg-white text-[#261E16] hover:border-[#216835]'
                        }`}
                      >
                        <CheckupPicture kind={opt.icon} />
                        <span className="text-sm font-bold leading-snug sm:text-base">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => (qIndex === 0 ? setMode('upload') : setQIndex((p) => p - 1))}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBBFA6] bg-white px-4 text-sm font-bold text-[#261E16]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{lang === 'ne' ? 'पछाडि' : 'Back'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      qIndex < questions.length - 1
                        ? setQIndex((p) => p + 1)
                        : runCheckupDiagnosis(answers)
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white"
                  >
                    <span>
                      {qIndex < questions.length - 1
                        ? lang === 'ne'
                          ? 'अर्को प्रश्न'
                          : 'Next'
                        : lang === 'ne'
                        ? 'नतिजा हेर्नुहोस्'
                        : 'See Result'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            {!loading && pipeline.failedStep && (
              <div className="space-y-3">
                <PipelineProgress lang={lang} state={pipeline} />
                <button
                  type="button"
                  onClick={() => runCheckupDiagnosis(answers)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{lang === 'ne' ? 'फेरि ३-चरण जाँच गर्नुहोस्' : 'Retry 3-Step Check'}</span>
                </button>
              </div>
            )}
            {!loading && !pipeline.failedStep && error && (
              <p className="text-sm font-semibold text-[#B42318]">{error}</p>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Plant Check-up Result Card */}
      {mode === 'result' && result && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={startNewCheckup}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#216835] bg-white px-4 text-sm font-bold text-[#184E27]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{lang === 'ne' ? 'नयाँ बिरुवा जाँच' : 'New Check-up'}</span>
            </button>
          </div>

          {result.isPoisoningEmergency ? (
            <PoisoningBanner lang={lang} message={result.doToday[0]} />
          ) : (
            <>
              {(result.unsure || result.needAnotherPhoto) && (
                <div className="no-print rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] p-4 text-[#78350F] space-y-2.5">
                  <p className="font-bold flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 shrink-0" />
                    <span>
                      {result.unsure
                        ? lang === 'ne'
                          ? 'पक्का भएन — रासायनिक विषादी दिइएको छैन'
                          : 'Not certain — no chemical recommended'
                        : lang === 'ne'
                        ? 'अर्को सफा फोटो चाहिन्छ'
                        : 'Please take a clearer photo'}
                    </span>
                  </p>
                  <p className="text-sm">
                    {result.checkerNote ||
                      result.photoTip ||
                      (lang === 'ne'
                        ? 'दिनको उज्यालोमा अर्को सफा फोटो खिच्नुहोस् वा कृषि प्राविधिकलाई देखाउनुहोस्।'
                        : 'Please take a clearer daylight photo or ask an agricultural technician.')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#7B5130] px-3.5 text-sm font-bold text-white"
                    >
                      <Camera className="h-4 w-4" />
                      <span>{lang === 'ne' ? 'अर्को फोटो खिच्नुहोस्' : 'Retake Photo'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('help')}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#7B5130] bg-white px-3.5 text-sm font-bold text-[#7B5130]"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>{lang === 'ne' ? 'सहायता मार्गदर्शन हेर्नुहोस्' : 'View Help Guide'}</span>
                    </button>
                  </div>
                </div>
              )}

              <PrescriptionSlip
                lang={lang}
                diag={result}
                onReadAloud={onReadAloud}
                onOpenChat={onOpenChatWithDiagnosis}
                onOpenFollowUp={() => setMode('followup')}
                onNavigate={onNavigate}
              />
            </>
          )}
        </div>
      )}

      {/* STEP 4: 3–7 Day Side-by-Side Follow-Up Comparison */}
      {mode === 'followup' && result && (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => setMode('result')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBBFA6] bg-white px-4 text-sm font-bold text-[#261E16]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{lang === 'ne' ? 'नतिजामा फर्कनुहोस्' : 'Back to Result'}</span>
          </button>

          <div className="overflow-hidden rounded-2xl clinic-slip">
            <ClipboardClasp
              title={lang === 'ne' ? '३–७ दिनपछिको फलो-अप तुलना' : '3–7 Day Follow-Up Comparison'}
            />
            <div className="p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-sm font-bold text-[#5A4D40]">
                    {lang === 'ne' ? `पुरानो फोटो (${result.dateLabel})` : `Old Photo (${result.dateLabel})`}
                  </p>
                  {result.photoDataUrl ? (
                    <img
                      src={result.photoDataUrl}
                      alt={lang === 'ne' ? 'पुरानो फोटो' : 'Old photo'}
                      className="h-60 w-full rounded-2xl border border-[#CBBFA6] object-cover"
                    />
                  ) : (
                    <div className="flex h-60 items-center justify-center rounded-2xl bg-[#EFE6D8] text-sm text-[#5A4D40]">
                      {lang === 'ne' ? 'पुरानो फोटो छैन' : 'No old photo'}
                    </div>
                  )}
                </div>

                <div>
                  <p className="mb-1.5 text-sm font-bold text-[#184E27]">
                    {lang === 'ne' ? 'नयाँ फोटो (अहिलेको अवस्था)' : 'New Photo (Now)'}
                  </p>
                  {newFollowUrl || result.followUp?.newPhotoDataUrl ? (
                    <img
                      src={newFollowUrl || result.followUp?.newPhotoDataUrl}
                      alt={lang === 'ne' ? 'नयाँ फोटो' : 'New follow-up photo'}
                      className="h-60 w-full rounded-2xl border border-[#216835] object-cover"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => followUpInputRef.current?.click()}
                      className="flex h-60 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#216835]/50 bg-[#ECF3E8]/70 text-[#184E27]"
                    >
                      <Camera className="h-8 w-8" />
                      <span className="font-bold">
                        {lang === 'ne' ? 'नयाँ फोटो राख्नुहोस्' : 'Upload New Photo'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => followUpInputRef.current?.click()}
                  className="min-h-[48px] rounded-xl border border-[#216835] bg-white px-4 text-sm font-bold text-[#184E27]"
                >
                  {lang === 'ne' ? 'नयाँ फोटो छान्नुहोस्' : 'Choose New Photo'}
                </button>
                <button
                  type="button"
                  disabled={!newFollowPayload || followLoading}
                  onClick={runFollowUpCompare}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#216835] px-5 text-base font-bold text-white disabled:opacity-50"
                >
                  {followLoading
                    ? lang === 'ne'
                      ? 'तुलना हुँदैछ...'
                      : 'Comparing...'
                    : lang === 'ne'
                    ? 'अवस्था तुलना गर्नुहोस्'
                    : 'Compare Photos'}
                </button>
              </div>

              {error && <p className="text-sm font-semibold text-[#B42318]">{error}</p>}

              {result.followUp && (
                <div className="space-y-3 border-t-2 border-dashed border-[#CBBFA6] pt-4">
                  <p className="text-xl font-bold">
                    {result.followUp.status === 'better' && (
                      <span className="text-[#184E27]">
                        {lang === 'ne' ? 'पहिलेभन्दा राम्रो देखिन्छ' : 'Looks Better'}
                      </span>
                    )}
                    {result.followUp.status === 'same' && (
                      <span className="text-[#7A4B2A]">
                        {lang === 'ne' ? 'अवस्था उस्तै देखिन्छ' : 'Looks About the Same'}
                      </span>
                    )}
                    {result.followUp.status === 'worse' && (
                      <span className="text-[#B42318]">
                        {lang === 'ne' ? 'समस्या बढेको देखिन्छ — प्राविधिकलाई देखाउनुहोस्' : 'Looks Worse — See a Technician'}
                      </span>
                    )}
                    {result.followUp.status === 'unclear' && (
                      <span className="text-[#5A4D40]">
                        {lang === 'ne' ? 'फोटो अस्पष्ट — अर्को उज्यालो फोटो राख्नुहोस्' : 'Unclear Comparison'}
                      </span>
                    )}
                  </p>
                  <p className="text-base text-[#261E16]">
                    <strong>{lang === 'ne' ? 'के भयो:' : 'What happened:'}</strong> {result.followUp.whatHappened}
                  </p>
                  <p className="text-base text-[#184E27]">
                    <strong>{lang === 'ne' ? 'अब के गर्ने:' : 'What to do:'}</strong> {result.followUp.whatToDo}
                  </p>
                  <p className="text-base text-[#9A3412]">
                    <strong>{lang === 'ne' ? 'के नगर्ने:' : 'What NOT to do:'}</strong> {result.followUp.whatNotToDo}
                  </p>

                  {result.followUp.seeTechnician && (
                    <button
                      type="button"
                      onClick={() => onNavigate('help')}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#B42318] px-4 text-base font-bold text-white"
                    >
                      <HelpCircle className="h-5 w-5" />
                      <span>{lang === 'ne' ? 'सहायता र प्राविधिक मार्गदर्शन हेर्नुहोस्' : 'View Help & Technician Guide'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
