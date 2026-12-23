import express, { Response } from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  BANNED_PESTICIDES_NEPAL,
  MISSING_INFO_TEXT,
  NATURAL_RECIPES,
  NEPAL_DISTRICTS,
  PLANTS,
  SCHEMES,
} from './src/data/farmData';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '16mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL = 'gemini-helium';

const ALL_RECIPE_IDS = NATURAL_RECIPES.map((r) => r.id);
const ALL_PESTICIDES = PLANTS.flatMap((p) => p.allowedPesticides);
const ALL_PESTICIDE_IDS = ALL_PESTICIDES.map((a) => a.id);
const ALL_PLANT_IDS = PLANTS.map((p) => p.id);

// Extra Nepali + common variants of banned pesticides for deterministic code blocking
const BANNED_TOKENS_EXTRA = [
  'डीडीटी', 'फोसफामिडन', 'मिथाइल प्याराथियन', 'मोनोक्रोटोफोस', 'इन्डोसल्फान',
  'फोरेट', 'कार्बोफ्युरान', 'कार्बारिल', 'डाइक्लोरभोस', 'बेनोमाइल', 'कार्बेन्डाजिम',
  'डाइकोफोल', 'लिन्डेन', 'एल्ड्रिन', 'डाइल्ड्रिन', 'क्लोरडेन', 'नुभान', 'nuvan',
  'फ्युरडान', 'furadan', 'thiodan', 'थियोडान', 'metacid', 'मेटासिड', 'rogor',
];

function buildCompactDataContext(): string {
  const plantsText = PLANTS.map((p) => {
    const pestList = p.pestsAndDiseases
      .map((d) => `${d.name.ne}/${d.name.en} (prevention: ${d.prevention.en}; natural: ${d.naturalFirst.en}; allowedRef: ${d.allowedPesticideId || 'none'})`)
      .join(' | ');
    const allowedList = p.allowedPesticides
      .map((a) => `[id=${a.id}] ${a.name.ne}/${a.name.en}, dose=${a.dosePerLiter}, PHI=${a.waitingPeriodDays}d`)
      .join(' | ');
    return `CROP [id=${p.id}] ${p.name.ne}/${p.name.en}: seed=${p.seedRateKgPerRopani} kg/ropani; varieties=${p.seedVarieties.map((v) => v.ne).join(', ')}; fertiliser/ropani=organic ${p.fertiliser.organicPerRopaniKg}kg, Urea ${p.fertiliser.ureaPerRopaniKg}kg, DAP ${p.fertiliser.dapPerRopaniKg}kg, Potash ${p.fertiliser.potashPerRopaniKg}kg; pests=${pestList}; allowedPesticides=${allowedList}`;
  }).join('\n');

  const recipesText = NATURAL_RECIPES.map(
    (r) => `[id=${r.id}] ${r.title.ne}/${r.title.en}, ferment=${r.fermentDays}d, dilution=${r.dilution.ne}, targets=${r.targets.ne}`
  ).join('\n');

  const schemeText = SCHEMES.map(
    (s) => `${s.title.ne}/${s.title.en}: ${s.summary.ne} (Office: ${s.office.ne})`
  ).join('\n');

  return [
    'APP DATA FILE (ONLY allowed source for pesticides, doses, water/fertiliser amounts, recipes, and schemes):',
    plantsText,
    'NATURAL RECIPES:',
    recipesText,
    'SCHEMES (SAMPLE, NOT VERIFIED):',
    schemeText,
    `BANNED PESTICIDES IN NEPAL (NEVER RECOMMEND): ${BANNED_PESTICIDES_NEPAL.join(', ')}`,
  ].join('\n');
}

const POISON_REGEX = /(विष\s*(खाय|खाए|लाग|पिय)|विषादी\s*(खाय|खाए|पिय|छ्याप|लाग|आँखा|मुख|पेट)|बान्ता|बेहोस|poison|swallow.*pesticide|drank.*pesticide|eye.*spray|pesticide.*burn|dizz.*spray)/i;

function isPoisoningQuery(text: string): boolean {
  return POISON_REGEX.test(text);
}

function getEmergency3Part(lang: 'ne' | 'en') {
  if (lang === 'en') {
    return {
      whatHappened: 'Possible pesticide poisoning — this is a medical emergency.',
      whatToDo: 'Go to the nearest hospital or health post IMMEDIATELY and bring the bottle label.',
      whatNotToDo: 'Do not wait at home, and do not force vomiting unless a doctor tells you to.',
    };
  }
  return {
    whatHappened: 'विषादीको विष लाग्ने गम्भीर खतरा देखियो।',
    whatToDo: 'तुरुन्तै नजिकको अस्पताल वा स्वास्थ्य चौकी जानुहोस् र डाक्टरलाई देखाउन बट्टाको लेबल साथमा लैजानुहोस्।',
    whatNotToDo: 'घरमै नपर्खनुहोस् र डाक्टरले नभनी बान्ता नगराउनुहोस्।',
  };
}

/**
 * DETERMINISTIC CODE SAFETY GUARD (runs independent of AI!)
 * 1. Detects banned pesticides in Nepal (English + Nepali variants).
 * 2. Detects unverified dose claims (ml/L, g/L, gm/L, एमएल, ग्राम, etc.) not present in farmData.ts.
 */
function findBannedPesticide(text: string): string | null {
  const lower = text.toLowerCase();
  for (const chem of BANNED_PESTICIDES_NEPAL) {
    const clean = chem.toLowerCase().replace(/\s*\(.*\)/, '').trim();
    if (clean.length >= 3 && lower.includes(clean)) return chem;
  }
  for (const token of BANNED_TOKENS_EXTRA) {
    if (lower.includes(token.toLowerCase())) return token;
  }
  return null;
}

const DOSE_PATTERN = /(\d+(?:\.\d+)?)\s*(ml\/l|g\/l|gm\/l|ml\s*per\s*l|g\s*per\s*l|एमएल|ml|ग्राम|g\b|चम्चा)/i;

function getApprovedDoseTokens(allowedPesticideIds: string[]): Set<string> {
  const allowed = new Set<string>();
  for (const id of allowedPesticideIds) {
    const p = ALL_PESTICIDES.find((x) => x.id === id);
    if (p) {
      allowed.add(String(p.doseValue));
      allowed.add(`${p.doseValue}`);
      allowed.add(p.dosePerLiter.toLowerCase());
    }
  }
  return allowed;
}

function sanitizeLineWithCode(
  line: string,
  allowedDoseNumbers: Set<string>,
  lang: 'ne' | 'en',
  allowChemicalMentions: boolean
): { text: string; flagged: boolean } {
  if (!line) return { text: '', flagged: false };

  const banned = findBannedPesticide(line);
  if (banned) {
    return {
      text: lang === 'ne'
        ? 'प्रतिबन्धित विषादीको उल्लेख हटाइयो। कृषि प्राविधिकसँग सोध्नुहोस्।'
        : 'Mention of a banned pesticide was removed. Ask a technician.',
      flagged: true,
    };
  }

  // If chemical doses are disallowed or don't match the data file, scrub dose claims deterministically
  const doseMatch = line.match(DOSE_PATTERN);
  if (doseMatch) {
    const num = doseMatch[1];
    if (!allowChemicalMentions || !allowedDoseNumbers.has(num)) {
      return {
        text: MISSING_INFO_TEXT[lang],
        flagged: true,
      };
    }
  }

  return { text: line, flagged: false };
}

function validateIdsAgainstDataFile(ids: {
  cropId?: string;
  recipeIds?: string[];
  pesticideIds?: string[];
}) {
  return {
    cropId: ids.cropId && ALL_PLANT_IDS.includes(ids.cropId) ? ids.cropId : '',
    recipeIds: Array.isArray(ids.recipeIds)
      ? [...new Set(ids.recipeIds.filter((id) => ALL_RECIPE_IDS.includes(id)))]
      : [],
    pesticideIds: Array.isArray(ids.pesticideIds)
      ? [...new Set(ids.pesticideIds.filter((id) => ALL_PESTICIDE_IDS.includes(id)))]
      : [],
  };
}

function problemsLikelyMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  const na = a.toLowerCase().trim();
  const nb = b.toLowerCase().trim();
  if (na === nb || na.includes(nb) || nb.includes(na)) return true;

  // Check shared meaningful disease/pest keywords (Nepali & English)
  const keywords = [
    ['डढुवा', 'blight'],
    ['मरुवा', 'blast'],
    ['गवारो', 'borer'],
    ['फौजी', 'armyworm'],
    ['लाही', 'aphid'],
    ['दोब्रिने', 'curl'],
    ['झिँगा', 'whitefly'],
    ['थ्रिप्स', 'thrips'],
    ['पुतली', 'diamondback', 'moth', 'लार्भा', 'caterpillar'],
    ['ढुसी', 'fung', 'mildew'],
    ['पहेँलो', 'yellow', 'nitrogen', 'nutrient', 'मल'],
    ['स्वस्थ', 'healthy'],
  ];
  for (const group of keywords) {
    const inA = group.some((k) => na.includes(k));
    const inB = group.some((k) => nb.includes(k));
    if (inA && inB) return true;
  }
  return false;
}

function writeSSE(res: Response, payload: Record<string, unknown>) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function initSSE(res: Response) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
}

function formatAnswersSummary(answers?: Record<string, string>): string {
  if (!answers) return 'No check-up answers provided.';
  return `Farmer check-up answers: affectedPart=${answers.part || 'unknown'}, sinceWhen=${answers.sinceWhen || 'unknown'}, fieldSpread=${answers.spread || 'unknown'}, recentRain=${answers.rain || 'unknown'}, alreadySprayed=${answers.sprayed || 'unknown'}.`;
}

async function callJsonInteraction(
  systemInstruction: string,
  input: unknown,
  schema: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const interaction = await ai.interactions.create({
    model: MODEL,
    system_instruction: systemInstruction,
    input: input as never,
    store: false,
    generation_config: { thinking_level: 'low' },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: schema as never,
    },
  });
  const text = interaction.output_text?.trim();
  if (!text) throw new Error('Empty AI step output.');
  return JSON.parse(text) as Record<string, unknown>;
}

/**
 * POST /api/diagnose — THREE-STEP VERIFIED AI CHECK (SSE progress stream)
 * 1. जाँच AI (Diagnoser): two most likely problems + visible reasons
 * 2. रुजु AI (Independent Checker): blind check + compare + deterministic data-file code guard
 * 3. भाषा AI (Simplifier): short simple Nepali rewrite without adding/changing facts
 */
app.post('/api/diagnose', async (req, res) => {
  initSSE(res);

  if (!process.env.GEMINI_API_KEY) {
    writeSSE(res, {
      type: 'error',
      step: 'diagnose',
      message: 'GEMINI_API_KEY is not configured on the server.',
    });
    res.end();
    return;
  }

  const { imageBase64, mimeType, note = '', lang = 'ne', checkupAnswers } = req.body as {
    imageBase64?: string;
    mimeType?: string;
    note?: string;
    lang?: 'ne' | 'en';
    checkupAnswers?: Record<string, string>;
  };

  if (!imageBase64 || !mimeType) {
    writeSSE(res, { type: 'error', step: 'diagnose', message: 'Photo is required.' });
    res.end();
    return;
  }

  if (note && isPoisoningQuery(note)) {
    const em = getEmergency3Part(lang);
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'done' });
    writeSSE(res, { type: 'progress', step: 'check', status: 'done' });
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'done' });
    writeSSE(res, {
      type: 'result',
      payload: {
        cropName: lang === 'ne' ? 'सुरक्षा चेतावनी' : 'Safety Emergency',
        problemName: lang === 'ne' ? 'विषादी विष लाग्ने खतरा' : 'Possible Pesticide Poisoning',
        confidence: 'high',
        severity: 'severe',
        unsure: false,
        checkerAgreed: true,
        needAnotherPhoto: false,
        whatHappened: em.whatHappened,
        doToday: [em.whatToDo],
        doNotDo: [em.whatNotToDo],
        prevention: [],
        naturalRecipeIds: [],
        allowedPesticideIds: [],
        extraAdvice: '',
        isPoisoningEmergency: true,
        sourceNote: 'Emergency Safety Guidance',
      },
    });
    res.end();
    return;
  }

  const dataContext = buildCompactDataContext();
  const baseInput = [
    { type: 'image', mime_type: mimeType, data: imageBase64 },
    {
      type: 'text',
      text: `${formatAnswersSummary(checkupAnswers)}\nFarmer note: "${note || 'None'}"`,
    },
  ];

  // ---------------- STEP 1: जाँच AI (Diagnoser) ----------------
  let step1: Record<string, unknown>;
  try {
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'running' });

    step1 = await callJsonInteraction(
      `You are "जाँच AI" (Diagnoser) in a Nepali village plant clinic.
Examine the plant photo and guided check-up answers.
Give the crop name, cropId strictly from [${ALL_PLANT_IDS.join(', ')}] (or ""), severity, confidence ("high"|"medium"|"low"), and the TWO most likely problems with SHORT visible reasons seen in the photo.
Also list candidate naturalRecipeIds strictly from [${ALL_RECIPE_IDS.join(', ')}] and candidate allowedPesticideIds strictly from [${ALL_PESTICIDE_IDS.join(', ')}].
Never invent doses, chemical names, or banned pesticides. Do not output any percentage.
Respond in ${lang === 'ne' ? 'simple Nepali (Devanagari)' : 'simple English'}.\n\n${dataContext}`,
      baseInput,
      {
        type: 'object',
        properties: {
          cropName: { type: 'string' },
          cropId: { type: 'string' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          severity: { type: 'string', enum: ['mild', 'moderate', 'severe', 'unknown'] },
          photoUnclear: { type: 'boolean' },
          photoTip: { type: 'string' },
          likelyProblems: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                problemName: { type: 'string' },
                reasons: { type: 'array', items: { type: 'string' } },
              },
              required: ['problemName', 'reasons'],
            },
          },
          doToday: { type: 'array', items: { type: 'string' } },
          doNotDo: { type: 'array', items: { type: 'string' } },
          prevention: { type: 'array', items: { type: 'string' } },
          naturalRecipeIds: { type: 'array', items: { type: 'string' } },
          allowedPesticideIds: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'cropName', 'cropId', 'confidence', 'severity', 'photoUnclear',
          'likelyProblems', 'doToday', 'doNotDo', 'prevention',
          'naturalRecipeIds', 'allowedPesticideIds',
        ],
      }
    );
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'done' });
  } catch (err) {
    console.error('Step 1 (जाँच AI) failed:', err);
    writeSSE(res, {
      type: 'progress',
      step: 'diagnose',
      status: 'failed',
    });
    writeSSE(res, {
      type: 'error',
      step: 'diagnose',
      message:
        lang === 'ne'
          ? 'जाँच AI असफल भयो। जाँच नभएको जवाफ देखाइएन — कृपया फेरि प्रयास गर्नुहोस्।'
          : 'Diagnoser step failed. No unchecked answer is shown — please try again.',
    });
    res.end();
    return;
  }

  // ---------------- STEP 2: रुजु AI (Blind Checker + Code Validator) ----------------
  let step2Blind: Record<string, unknown>;
  try {
    writeSSE(res, { type: 'progress', step: 'check', status: 'running' });

    // IMPORTANT: रुजु AI examines photo & answers WITHOUT seeing Step 1!
    step2Blind = await callJsonInteraction(
      `You are "रुजु AI" (Independent Checker) in a Nepali village plant clinic.
You are examining this photo and check-up answers INDEPENDENTLY (blind second opinion).
Identify the single most likely crop and problem, confidence ("high"|"medium"|"low"), whether the photo is unclear, and visible reasons.
Also verify which recipeIds from [${ALL_RECIPE_IDS.join(', ')}] and pesticideIds from [${ALL_PESTICIDE_IDS.join(', ')}] are genuinely present in the app data file for this problem.
Do NOT invent doses or mention banned pesticides. Do not output any percentage.
Respond in ${lang === 'ne' ? 'simple Nepali (Devanagari)' : 'simple English'}.\n\n${dataContext}`,
      baseInput,
      {
        type: 'object',
        properties: {
          cropName: { type: 'string' },
          cropId: { type: 'string' },
          topProblem: { type: 'string' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          photoUnclear: { type: 'boolean' },
          photoTip: { type: 'string' },
          verifiedNaturalRecipeIds: { type: 'array', items: { type: 'string' } },
          verifiedAllowedPesticideIds: { type: 'array', items: { type: 'string' } },
          reason: { type: 'string' },
        },
        required: [
          'cropName', 'cropId', 'topProblem', 'confidence', 'photoUnclear',
          'verifiedNaturalRecipeIds', 'verifiedAllowedPesticideIds', 'reason',
        ],
      }
    );
  } catch (err) {
    console.error('Step 2 (रुजु AI) failed:', err);
    writeSSE(res, { type: 'progress', step: 'check', status: 'failed' });
    writeSSE(res, {
      type: 'error',
      step: 'check',
      message:
        lang === 'ne'
          ? 'रुजु AI असफल भयो। जाँच नभएको जवाफ देखाइएन — कृपया फेरि प्रयास गर्नुहोस्।'
          : 'Checker step failed. No unchecked answer is shown — please try again.',
    });
    res.end();
    return;
  }

  // Compare Step 1 and Step 2 deterministically in ordinary code
  const s1Likely = Array.isArray(step1.likelyProblems)
    ? (step1.likelyProblems as Array<{ problemName: string; reasons: string[] }>).slice(0, 2)
    : [];
  const s1Top = s1Likely[0]?.problemName || '';
  const s2Top = String(step2Blind.topProblem || '');

  const agreed = problemsLikelyMatch(s1Top, s2Top);
  const lowConfidence =
    step1.confidence === 'low' ||
    step2Blind.confidence === 'low' ||
    Boolean(step1.photoUnclear) ||
    Boolean(step2Blind.photoUnclear);
  const unsure = !agreed || lowConfidence;

  // Intersect IDs strictly against farmData.ts (if unsure, NO chemical pesticides!)
  const s1Ids = validateIdsAgainstDataFile({
    cropId: String(step1.cropId || ''),
    recipeIds: step1.naturalRecipeIds as string[],
    pesticideIds: step1.allowedPesticideIds as string[],
  });
  const s2Ids = validateIdsAgainstDataFile({
    cropId: String(step2Blind.cropId || ''),
    recipeIds: step2Blind.verifiedNaturalRecipeIds as string[],
    pesticideIds: step2Blind.verifiedAllowedPesticideIds as string[],
  });

  const approvedRecipeIds = s1Ids.recipeIds.filter((id) => s2Ids.recipeIds.includes(id));
  const fallbackRecipeIds = approvedRecipeIds.length > 0 ? approvedRecipeIds : s2Ids.recipeIds;
  const approvedPesticideIds = unsure
    ? [] // STRICT RULE: if Step 1 & Step 2 disagree or confidence is low -> NO chemical!
    : s1Ids.pesticideIds.filter((id) => s2Ids.pesticideIds.includes(id));
  const approvedCropId = s1Ids.cropId === s2Ids.cropId ? s1Ids.cropId : (s2Ids.cropId || s1Ids.cropId);

  const checkerNote = unsure
    ? lang === 'ne'
      ? agreed
        ? 'विश्वास कम छ वा फोटो अस्पष्ट छ। पक्का भएन — रासायनिक विषादी दिइएन।'
        : `जाँच AI (${s1Top || 'अस्पष्ट'}) र रुजु AI (${s2Top || 'अस्पष्ट'}) बीच मेल खाएन। पक्का भएन — रासायनिक विषादी दिइएन।`
      : agreed
      ? 'Low confidence or unclear photo. Not certain — no chemical recommendation given.'
      : `Step 1 (${s1Top || 'unclear'}) and Step 2 (${s2Top || 'unclear'}) disagreed. Not certain — no chemical given.`
    : lang === 'ne'
    ? 'जाँच AI र रुजु AI दुवैले एउटै समस्या पुष्टि गरे। विषादी र मात्रा डेटा फाइलसँग रुजु गरियो।'
    : 'Diagnoser and independent Checker agreed. All items verified against the data file.';

  writeSSE(res, { type: 'progress', step: 'check', status: 'done' });

  // ---------------- STEP 3: भाषा AI (Simplifier) ----------------
  let step3: Record<string, unknown>;
  try {
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'running' });

    const approvedFacts = {
      cropName: String(step2Blind.cropName || step1.cropName || ''),
      problemName: unsure
        ? lang === 'ne'
          ? 'पक्का भएन'
          : 'Not certain'
        : s2Top || s1Top,
      unsure,
      checkerNote,
      doToday: unsure
        ? [
            lang === 'ne'
              ? 'दिनको उज्यालोमा पातको माथि र तल्लो भागको अर्को सफा फोटो खिच्नुहोस्।'
              : 'Take another clear daylight photo of both sides of the leaf.',
            lang === 'ne'
              ? 'नजिकको कृषि प्राविधिकलाई बिरुवा वा यो फोटो देखाउनुहोस्।'
              : 'Show the plant or photo to a local agricultural technician.',
          ]
        : (step1.doToday as string[]),
      doNotDo: unsure
        ? [
            lang === 'ne'
              ? 'पक्का नहुन्जेल कुनै रासायनिक विषादी नछर्नुहोस्।'
              : 'Do not spray any chemical pesticide until confirmed.',
            lang === 'ne'
              ? 'पानी परेको वा चर्को घाममा केही नछर्नुहोस्।'
              : 'Do not spray in rain or harsh noon sun.',
          ]
        : (step1.doNotDo as string[]),
      prevention: (step1.prevention as string[]) || [],
    };

    step3 = await callJsonInteraction(
      `You are "भाषा AI" (Simplifier) for Nepali farmers who may read very little.
Rewrite ONLY the approved facts below into very short, simple ${lang === 'ne' ? 'everyday Nepali (correct Devanagari, farmers words: रोग, कीरा, मल, सिँचाइ, विषादी)' : 'everyday English'}.
STRICT RULES:
- DO NOT add any new pesticide name, chemical dose, water amount, number, price, or claim!
- DO NOT change whether unsure is true or false. If unsure is true, keep problemName="पक्का भएन" (or "Not certain").
- Keep each bullet under 14 words.`,
      `Approved verified facts:\n${JSON.stringify(approvedFacts)}`,
      {
        type: 'object',
        properties: {
          whatHappened: { type: 'string' },
          doToday: { type: 'array', items: { type: 'string' } },
          doNotDo: { type: 'array', items: { type: 'string' } },
          prevention: { type: 'array', items: { type: 'string' } },
        },
        required: ['whatHappened', 'doToday', 'doNotDo', 'prevention'],
      }
    );
  } catch (err) {
    console.error('Step 3 (भाषा AI) failed:', err);
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'failed' });
    writeSSE(res, {
      type: 'error',
      step: 'simplify',
      message:
        lang === 'ne'
          ? 'सरल भाषा AI असफल भयो। जाँच नभएको जवाफ देखाइएन — कृपया फेरि प्रयास गर्नुहोस्।'
          : 'Simplifier step failed. No unchecked answer is shown — please try again.',
    });
    res.end();
    return;
  }

  // Final deterministic code scrub on Step 3 text
  const approvedDoseNumbers = getApprovedDoseTokens(approvedPesticideIds);
  const allowChemText = !unsure && approvedPesticideIds.length > 0;

  const cleanWhat = sanitizeLineWithCode(String(step3.whatHappened || ''), approvedDoseNumbers, lang, allowChemText).text;
  const cleanDoToday = (Array.isArray(step3.doToday) ? step3.doToday : [])
    .slice(0, 3)
    .map((line) => sanitizeLineWithCode(String(line), approvedDoseNumbers, lang, allowChemText).text);
  const cleanDoNotDo = (Array.isArray(step3.doNotDo) ? step3.doNotDo : [])
    .slice(0, 3)
    .map((line) => sanitizeLineWithCode(String(line), approvedDoseNumbers, lang, allowChemText).text);
  const cleanPrevention = (Array.isArray(step3.prevention) ? step3.prevention : [])
    .slice(0, 3)
    .map((line) => sanitizeLineWithCode(String(line), approvedDoseNumbers, lang, allowChemText).text);

  writeSSE(res, { type: 'progress', step: 'simplify', status: 'done' });
  writeSSE(res, {
    type: 'result',
    payload: {
      cropName: String(step2Blind.cropName || step1.cropName || (lang === 'ne' ? 'बाली' : 'Crop')),
      cropId: approvedCropId || undefined,
      problemName: unsure
        ? lang === 'ne'
          ? 'पक्का भएन'
          : 'Not certain'
        : s2Top || s1Top,
      confidence: unsure ? 'low' : step2Blind.confidence === 'high' && step1.confidence === 'high' ? 'high' : 'medium',
      severity: ['mild', 'moderate', 'severe', 'unknown'].includes(String(step1.severity))
        ? String(step1.severity)
        : 'unknown',
      unsure,
      checkerAgreed: agreed,
      checkerNote,
      likelyProblems: s1Likely,
      needAnotherPhoto: unsure || Boolean(step2Blind.photoUnclear) || Boolean(step1.photoUnclear),
      photoTip: String(step2Blind.photoTip || step1.photoTip || ''),
      whatHappened: unsure ? (lang === 'ne' ? `पक्का भएन। ${cleanWhat}` : `Not certain. ${cleanWhat}`) : cleanWhat,
      doToday: cleanDoToday,
      doNotDo: cleanDoNotDo,
      prevention: cleanPrevention,
      naturalRecipeIds: unsure ? [] : fallbackRecipeIds,
      allowedPesticideIds: approvedPesticideIds,
      extraAdvice: '',
      missingInfoNote:
        unsure
          ? lang === 'ne'
            ? 'पक्का नभएकोले रासायनिक विषादी सिफारिस गरिएको छैन।'
            : 'Because diagnosis is uncertain, no chemical pesticide is recommended.'
          : approvedPesticideIds.length === 0
          ? MISSING_INFO_TEXT[lang]
          : '',
      sourceNote:
        lang === 'ne'
          ? '३-चरण जाँच (जाँच → रुजु → सरल भाषा) पूरा भयो। विषादी र खर्च एपको नमुना डेटा (प्रमाणित छैन) बाट मात्र।'
          : 'Verified by 3-step check (Diagnose → Check → Simplify). Data items are sample (not verified).',
    },
  });
  res.end();
});

/**
 * POST /api/chat — THREE-STEP VERIFIED CROSS-QUESTION CHECK (SSE progress stream)
 */
app.post('/api/chat', async (req, res) => {
  initSSE(res);

  if (!process.env.GEMINI_API_KEY) {
    writeSSE(res, {
      type: 'error',
      step: 'diagnose',
      message: 'GEMINI_API_KEY is not configured on the server.',
    });
    res.end();
    return;
  }

  const {
    messages = [],
    diagnosisContext = null,
    imageBase64 = '',
    mimeType = '',
    lang = 'ne',
  } = req.body as {
    messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
    diagnosisContext?: {
      cropName: string;
      problemName: string;
      severity: string;
      doToday: string[];
      allowedPesticideIds?: string[];
    } | null;
    imageBase64?: string;
    mimeType?: string;
    lang?: 'ne' | 'en';
  };

  const latestUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text || '';
  if (isPoisoningQuery(latestUserMsg)) {
    const em = getEmergency3Part(lang);
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'done' });
    writeSSE(res, { type: 'progress', step: 'check', status: 'done' });
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'done' });
    writeSSE(res, {
      type: 'result',
      payload: {
        reply: `${em.whatHappened}\n${em.whatToDo}\n${em.whatNotToDo}`,
        structured: em,
        isEmergency: true,
        verified: true,
      },
    });
    res.end();
    return;
  }

  const dataContext = buildCompactDataContext();
  const diagText = diagnosisContext
    ? `ACTIVE PRESCRIPTION: Crop=${diagnosisContext.cropName}, Problem=${diagnosisContext.problemName}, Severity=${diagnosisContext.severity}, Steps=${(diagnosisContext.doToday || []).join('; ')}`
    : 'No active prescription.';

  const userContent: Array<Record<string, unknown>> = [];
  if (imageBase64 && mimeType) {
    userContent.push({ type: 'image', mime_type: mimeType, data: imageBase64 });
  }
  userContent.push({ type: 'text', text: latestUserMsg || 'कृपया यो फोटो हेर्नुहोस्।' });

  const threePartSchema = {
    type: 'object',
    properties: {
      whatHappened: { type: 'string' },
      whatToDo: { type: 'string' },
      whatNotToDo: { type: 'string' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
      referencedPesticideIds: { type: 'array', items: { type: 'string' } },
    },
    required: ['whatHappened', 'whatToDo', 'whatNotToDo', 'confidence', 'referencedPesticideIds'],
  };

  // ---------------- STEP 1: जाँच AI ----------------
  let step1: Record<string, unknown>;
  try {
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'running' });
    step1 = await callJsonInteraction(
      `You are "जाँच AI" in a Nepali village plant clinic answering a farmer's cross-question.
Answer ONLY about plants, farming, weather, schemes, and farmer support. Politely decline unrelated topics.
Use ONLY facts from the APP DATA FILE below. If missing, say "${MISSING_INFO_TEXT[lang]}".
Never suggest banned pesticides in Nepal.
Return short 3-part fields: whatHappened, whatToDo, whatNotToDo, confidence, referencedPesticideIds (from [${ALL_PESTICIDE_IDS.join(', ')}]).
${diagText}\n\n${dataContext}`,
      userContent,
      threePartSchema
    );
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'done' });
  } catch (err) {
    console.error('Chat Step 1 failed:', err);
    writeSSE(res, { type: 'progress', step: 'diagnose', status: 'failed' });
    writeSSE(res, {
      type: 'error',
      step: 'diagnose',
      message:
        lang === 'ne'
          ? 'जाँच AI असफल भयो। जाँच नभएको जवाफ देखाइएन।'
          : 'Diagnoser step failed. No unchecked answer shown.',
    });
    res.end();
    return;
  }

  // ---------------- STEP 2: रुजु AI (Blind Check + Data Audit) ----------------
  let step2: Record<string, unknown>;
  try {
    writeSSE(res, { type: 'progress', step: 'check', status: 'running' });

    // First answer independently WITHOUT seeing Step 1!
    const blindAnswer = await callJsonInteraction(
      `You are "रुजु AI" (Independent Checker). Answer the farmer's question independently WITHOUT seeing any previous AI draft.
Verify strictly against the APP DATA FILE below. If a pesticide, dose, water amount, price, or recipe is missing, say "${MISSING_INFO_TEXT[lang]}".
Never suggest banned pesticides. Answer ONLY farming questions.
${diagText}\n\n${dataContext}`,
      userContent,
      threePartSchema
    );

    const s1Ids = validateIdsAgainstDataFile({
      pesticideIds: (step1.referencedPesticideIds as string[]) || [],
    }).pesticideIds;
    const s2Ids = validateIdsAgainstDataFile({
      pesticideIds: (blindAnswer.referencedPesticideIds as string[]) || [],
    }).pesticideIds;
    const validIds = s1Ids.filter((id) => s2Ids.includes(id));
    const pesticideDisagreed =
      (s1Ids.length > 0 || s2Ids.length > 0) && validIds.length === 0;
    const lowConf =
      step1.confidence === 'low' ||
      blindAnswer.confidence === 'low' ||
      pesticideDisagreed;

    // Code-level audit on Step 2 draft
    const allowedDoses = getApprovedDoseTokens(lowConf ? [] : validIds);
    const allowChem = !lowConf && validIds.length > 0;
    const checkedWhat = sanitizeLineWithCode(String(blindAnswer.whatHappened || ''), allowedDoses, lang, allowChem);
    const checkedDo = sanitizeLineWithCode(String(blindAnswer.whatToDo || ''), allowedDoses, lang, allowChem);
    const checkedDont = sanitizeLineWithCode(String(blindAnswer.whatNotToDo || ''), allowedDoses, lang, allowChem);

    step2 = {
      whatHappened: lowConf
        ? lang === 'ne'
          ? `पक्का भएन। ${checkedWhat.text}`
          : `Not certain. ${checkedWhat.text}`
        : checkedWhat.text,
      whatToDo: lowConf
        ? lang === 'ne'
          ? 'स्पष्ट फोटो पठाउनुहोस् वा कृषि प्राविधिकलाई सोध्नुहोस्। रासायनिक विषादी सिफारिस गरिँदैन।'
          : 'Send a clearer photo or ask an agricultural technician. No chemical recommended.'
        : checkedDo.text,
      whatNotToDo: checkedDont.text,
      unsure: lowConf,
      allowedPesticideIds: lowConf ? [] : validIds,
    };
    writeSSE(res, { type: 'progress', step: 'check', status: 'done' });
  } catch (err) {
    console.error('Chat Step 2 failed:', err);
    writeSSE(res, { type: 'progress', step: 'check', status: 'failed' });
    writeSSE(res, {
      type: 'error',
      step: 'check',
      message:
        lang === 'ne'
          ? 'रुजु AI असफल भयो। जाँच नभएको जवाफ देखाइएन।'
          : 'Checker step failed. No unchecked answer shown.',
    });
    res.end();
    return;
  }

  // ---------------- STEP 3: भाषा AI (Simplifier) ----------------
  let step3: Record<string, unknown>;
  try {
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'running' });
    step3 = await callJsonInteraction(
      `You are "भाषा AI" (Simplifier). Rewrite ONLY these approved verified facts into very short, simple ${
        lang === 'ne' ? 'everyday Nepali (correct Devanagari)' : 'everyday English'
      }.
Do NOT add or change any facts, numbers, doses, or pesticide names.`,
      JSON.stringify({
        whatHappened: step2.whatHappened,
        whatToDo: step2.whatToDo,
        whatNotToDo: step2.whatNotToDo,
        unsure: step2.unsure,
      }),
      {
        type: 'object',
        properties: {
          whatHappened: { type: 'string' },
          whatToDo: { type: 'string' },
          whatNotToDo: { type: 'string' },
        },
        required: ['whatHappened', 'whatToDo', 'whatNotToDo'],
      }
    );
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'done' });
  } catch (err) {
    console.error('Chat Step 3 failed:', err);
    writeSSE(res, { type: 'progress', step: 'simplify', status: 'failed' });
    writeSSE(res, {
      type: 'error',
      step: 'simplify',
      message:
        lang === 'ne'
          ? 'सरल भाषा AI असफल भयो। जाँच नभएको जवाफ देखाइएन।'
          : 'Simplifier step failed. No unchecked answer shown.',
    });
    res.end();
    return;
  }

  // Final deterministic code scrub
  const finalAllowedIds = (step2.allowedPesticideIds as string[]) || [];
  const finalDoses = getApprovedDoseTokens(finalAllowedIds);
  const allowFinalChem = !step2.unsure && finalAllowedIds.length > 0;
  const w1 = sanitizeLineWithCode(String(step3.whatHappened || ''), finalDoses, lang, allowFinalChem).text;
  const w2 = sanitizeLineWithCode(String(step3.whatToDo || ''), finalDoses, lang, allowFinalChem).text;
  const w3 = sanitizeLineWithCode(String(step3.whatNotToDo || ''), finalDoses, lang, allowFinalChem).text;

  const reply =
    lang === 'ne'
      ? `के भयो: ${w1}\nअब के गर्ने: ${w2}\nके नगर्ने: ${w3}`
      : `What happened: ${w1}\nWhat to do: ${w2}\nWhat not to do: ${w3}`;

  writeSSE(res, {
    type: 'result',
    payload: {
      reply,
      structured: { whatHappened: w1, whatToDo: w2, whatNotToDo: w3, unsure: Boolean(step2.unsure) },
      isEmergency: false,
      verified: true,
    },
  });
  res.end();
});

/**
 * POST /api/followup — Compare old photo vs new photo after 3-7 days
 */
app.post('/api/followup', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const {
      oldImageBase64,
      oldMimeType = 'image/jpeg',
      newImageBase64,
      newMimeType = 'image/jpeg',
      cropName = '',
      problemName = '',
      lang = 'ne',
    } = req.body as {
      oldImageBase64?: string;
      oldMimeType?: string;
      newImageBase64?: string;
      newMimeType?: string;
      cropName?: string;
      problemName?: string;
      lang?: 'ne' | 'en';
    };

    if (!oldImageBase64 || !newImageBase64) {
      res.status(400).json({ error: 'Both old and new photos are required.' });
      return;
    }

    const parsed = await callJsonInteraction(
      `You are a village plant clinic doctor comparing TWO photos of the SAME crop taken 3-7 days apart.
Image 1 is OLD. Image 2 is NEW.
Respond in ${lang === 'ne' ? 'very short everyday Nepali (Devanagari)' : 'very short simple English'}.
Decide status: "better", "same", "worse", or "unclear".
Never invent pesticide names or chemical doses.`,
      [
        { type: 'text', text: `Previous crop: ${cropName}. Problem: ${problemName}. Image 1 (OLD):` },
        { type: 'image', mime_type: oldMimeType, data: oldImageBase64 },
        { type: 'text', text: 'Image 2 (NEW):' },
        { type: 'image', mime_type: newMimeType, data: newImageBase64 },
      ],
      {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['better', 'same', 'worse', 'unclear'] },
          whatHappened: { type: 'string' },
          whatToDo: { type: 'string' },
          whatNotToDo: { type: 'string' },
          seeTechnician: { type: 'boolean' },
        },
        required: ['status', 'whatHappened', 'whatToDo', 'whatNotToDo', 'seeTechnician'],
      }
    );

    const status = ['better', 'same', 'worse', 'unclear'].includes(String(parsed.status))
      ? String(parsed.status)
      : 'unclear';
    const noDoses = new Set<string>();
    res.json({
      status,
      whatHappened: sanitizeLineWithCode(String(parsed.whatHappened || ''), noDoses, lang, false).text,
      whatToDo: sanitizeLineWithCode(String(parsed.whatToDo || ''), noDoses, lang, false).text,
      whatNotToDo: sanitizeLineWithCode(String(parsed.whatNotToDo || ''), noDoses, lang, false).text,
      seeTechnician: Boolean(parsed.seeTechnician || status === 'worse'),
    });
  } catch (err: unknown) {
    console.error('Follow-up API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Follow-up comparison failed.' });
  }
});

/**
 * GET /api/weather?district=kathmandu — Real Open-Meteo weather forecast (NO fake fallback!)
 */
app.get('/api/weather', async (req, res) => {
  const districtId = String(req.query.district || 'kathmandu');
  const district = NEPAL_DISTRICTS.find((d) => d.id === districtId) || NEPAL_DISTRICTS[0];

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
      `&timezone=Asia%2FKathmandu&forecast_days=5`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!upstream.ok) throw new Error(`Open-Meteo status ${upstream.status}`);

    const data = (await upstream.json()) as {
      current?: {
        temperature_2m: number;
        relative_humidity_2m: number;
        precipitation: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_sum: number[];
        precipitation_probability_max: number[];
        wind_speed_10m_max: number[];
      };
    };

    if (!data.current || !data.daily) throw new Error('Incomplete weather payload.');

    const rainProbToday = data.daily.precipitation_probability_max?.[0] ?? 0;
    const rainSumToday = data.daily.precipitation_sum?.[0] ?? 0;
    const windNow = data.current.wind_speed_10m ?? 0;
    const rainLikely = rainProbToday >= 45 || rainSumToday >= 1.5 || data.current.precipitation > 0.2;
    const windy = windNow >= 18;

    let canSpray = true;
    let adviceNe = 'आज मौसम सफा देखिन्छ। बिहान वा साँझको बेला विषादी वा झोलमल छर्न ठीक छ।';
    let adviceEn = 'Weather looks suitable today. Morning or late afternoon is safe for spraying.';
    let irrigationNe = 'माटो छामेर सुख्खा भएमा मात्र बिहान-साँझ सिँचाइ गर्नुहोस्।';
    let irrigationEn = 'Check soil moisture; irrigate in morning or evening if dry.';

    if (rainLikely) {
      canSpray = false;
      adviceNe = 'आज पानी पर्ने सम्भावना छ, विषादी नछर्नुहोस्। छरेमा पानीले बगाएर नोक्सान हुन्छ।';
      adviceEn = 'Rain is expected today — do not spray. Rain will wash off the solution.';
      irrigationNe = 'वर्षाको सम्भावना भएकाले आज सिँचाइ स्थगित गर्नुहोस् र निकास सफा राख्नुहोस्।';
      irrigationEn = 'Skip irrigation today due to rain chance and keep drains clear.';
    } else if (windy) {
      canSpray = false;
      adviceNe = 'आज हावा तेज चलेको छ, विषादी नछर्नुहोस्। उडेर अनुहार र अर्को खेतमा पर्न सक्छ।';
      adviceEn = 'Strong wind today — do not spray. Mist can drift onto your face or nearby crops.';
    } else if (data.current.temperature_2m >= 31) {
      adviceNe = 'दिउँसो घाम चर्को छ। बिहान वा घाम ढलेपछि साँझ मात्र विषादी वा झोलमल छर्नुहोस्।';
      adviceEn = 'Hot afternoon ahead. Spray only early morning or after sunset.';
      irrigationNe = 'गर्मी धेरै भएकाले साँझको समयमा बोटको फेदमा पानी दिनुहोस्।';
      irrigationEn = 'Water plant bases in the evening because of high heat.';
    }

    res.json({
      available: true,
      districtId: district.id,
      districtName: `${district.name.ne} (${district.name.en})`,
      fetchedAt: new Date().toISOString(),
      source: 'Open-Meteo Live Weather API',
      current: {
        temperature: Math.round(data.current.temperature_2m),
        humidity: Math.round(data.current.relative_humidity_2m),
        windSpeed: Math.round(data.current.wind_speed_10m),
        precipitation: Number(data.current.precipitation.toFixed(1)),
        weatherCode: data.current.weather_code,
      },
      daily: data.daily.time.map((date, idx) => ({
        date,
        tempMax: Math.round(data.daily!.temperature_2m_max[idx]),
        tempMin: Math.round(data.daily!.temperature_2m_min[idx]),
        rainProb: Math.round(data.daily!.precipitation_probability_max[idx] ?? 0),
        precipitationSum: Number((data.daily!.precipitation_sum[idx] ?? 0).toFixed(1)),
        windMax: Math.round(data.daily!.wind_speed_10m_max[idx] ?? 0),
        weatherCode: data.daily!.weather_code[idx] ?? 0,
      })),
      advice: {
        canSpray,
        ne: adviceNe,
        en: adviceEn,
        irrigationNe,
        irrigationEn,
      },
    });
  } catch (err: unknown) {
    console.warn('Weather API unavailable:', err);
    res.json({
      available: false,
      districtId: district.id,
      districtName: `${district.name.ne} (${district.name.en})`,
      fetchedAt: new Date().toISOString(),
      source: 'Open-Meteo',
      errorMessage: {
        ne: 'मौसम सेवा अहिले उपलब्ध छैन। इन्टरनेट जाँचेर पुनः प्रयास गर्नुहोस् वा स्थानीय मौसम हेरेर मात्र विषादी छर्नुहोस्।',
        en: 'Weather service is currently unavailable. Please check your connection or verify sky/wind before spraying.',
      },
    });
  }
});

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KrishiAI 3-step clinic server listening on http://localhost:${PORT}`);
  });
}

startServer();
