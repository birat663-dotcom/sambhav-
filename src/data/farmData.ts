/**
 * =========================================================================
 * KrishiAI: बिरुवा डाक्टर — मुख्य कृषि तथ्यांक फाइल (EDITABLE DATA FILE)
 * =========================================================================
 *
 * कसरी सम्पादन गर्ने (HOW TO EDIT):
 * १. हरेक जानकारीको तल `source`, `lastChecked`, र `verified` छ।
 *    नमूना (sample) जानकारीमा `verified: false` राखिएको छ।
 *    कृषि ज्ञान केन्द्र वा अधिकृत स्रोतबाट जाँचेपछि मात्र `verified: true` बनाउनुहोस्।
 * २. नयाँ बाली थप्न `PLANTS` सूचीमा एउटा वस्तु (object) कपी गरेर थप्नुहोस्।
 * ३. नेपालमा प्रतिबन्धित विषादी कहिल्यै सिफारिस सूचीमा नराख्नुहोस् (`BANNED_PESTICIDES_NEPAL` हेर्नुहोस्)।
 * ४. कुनै जानकारी नभएको अवस्थामा एपले भन्छ:
 *    "यो जानकारी उपलब्ध छैन, कृषि प्राविधिकलाई सोध्नुहोस्।"
 */

export type Lang = 'ne' | 'en';

export interface BiText {
  ne: string;
  en: string;
}

export interface DataMeta {
  source: BiText;
  lastChecked: string; // YYYY-MM-DD
  verified: boolean;
}

export interface WaterStage extends DataMeta {
  stage: 'seedling' | 'growing' | 'flowering' | 'harvest';
  stageLabel: BiText;
  frequency: BiText;
  amountNote: BiText;
  soilNote: BiText;
  seasonNote: BiText;
}

export interface AllowedPesticide extends DataMeta {
  id: string;
  name: BiText;
  activeIngredient: string;
  type: 'biological' | 'chemical_allowed';
  target: BiText;
  dosePerLiter: string; // numeric label for spray calculator, e.g. "2 ml/L"
  doseValue: number;
  doseUnit: 'ml' | 'g';
  waitingPeriodDays: number; // काट्नु अघिको पर्खने समय (PHI)
  safetyNote: BiText;
}

export interface DistrictAlertItem extends DataMeta {
  id: string;
  districtId: string;
  plantId: string;
  problemName: BiText;
  severity: 'mild' | 'moderate' | 'severe';
  reportedCount: number;
  date: string;
  adviceShort: BiText;
  isDemo: boolean; // true -> show "नमुना" label clearly
}

export interface PestDiseaseItem extends DataMeta {
  id: string;
  name: BiText;
  kind: 'pest' | 'disease';
  symptoms: BiText;
  prevention: BiText;
  naturalFirst: BiText;
  allowedPesticideId?: string;
}

export interface FertiliserPlan extends DataMeta {
  basal: BiText;
  topDress: BiText;
  organicPerRopaniKg: number;
  ureaPerRopaniKg: number;
  dapPerRopaniKg: number;
  potashPerRopaniKg: number;
  note: BiText;
}

export interface TimelineTaskTemplate {
  dayOffset: number;
  category: 'sowing' | 'water' | 'fertiliser' | 'pest' | 'harvest';
  title: BiText;
  detail: BiText;
}

export interface PlantRecord extends DataMeta {
  id: string;
  name: BiText;
  category: 'vegetable' | 'grain';
  imageUrl?: string; // Generate or add local image path, or leave empty for custom SVG illustration
  illustrationKey: 'tomato' | 'rice' | 'maize' | 'potato' | 'cauliflower' | 'chili';
  shortNote: BiText;
  seedRateKgPerRopani: number;
  seedVarieties: Array<BiText & { note: BiText }>;
  seasonSummary: BiText;
  soilSummary: BiText;
  waterStages: WaterStage[];
  pestsAndDiseases: PestDiseaseItem[];
  fertiliser: FertiliserPlan;
  allowedPesticides: AllowedPesticide[];
  storageAfterHarvest: BiText;
  durationDays: number;
  timeline: TimelineTaskTemplate[];
}

export interface NaturalRecipe extends DataMeta {
  id: string;
  title: BiText;
  subtitle: BiText;
  imageUrl?: string;
  illustrationKey: 'jholmal' | 'neem' | 'garlic_chili' | 'ash_urine';
  fermentDays: number;
  dilution: BiText;
  targets: BiText;
  materials: Array<{ item: BiText; amount: BiText }>;
  steps: BiText[];
  howToApply: BiText;
  hygieneSafety: BiText;
}

export interface SchemeItem extends DataMeta {
  id: string;
  category: 'insurance' | 'subsidy' | 'soil' | 'training';
  title: BiText;
  summary: BiText;
  whoCanApply: BiText;
  howToApply: BiText[];
  documents: BiText[];
  office: BiText;
}

export interface HelpGuideItem extends DataMeta {
  id: string;
  title: BiText;
  points: BiText[];
}

export interface NepalDistrict {
  id: string;
  name: BiText;
  zone: 'terai' | 'hill' | 'mountain';
  lat: number;
  lon: number;
}

/**
 * नेपालमा सामान्यतया बोलिने अस्वीकृति/सूचना सन्देश
 */
export const MISSING_INFO_TEXT: BiText = {
  ne: 'यो जानकारी उपलब्ध छैन, कृषि प्राविधिकलाई सोध्नुहोस्।',
  en: 'This information is not available. Please ask an agricultural technician.',
};

export const HERO_IMAGE_URL = '/src/assets/images/hero_nepal_farm_1798012901634.jpg';

/**
 * नेपालका प्रमुख कृषि जिल्लाहरू (वास्तविक मौसम सेवाका लागि अक्षांश/देशान्तर सहित)
 */
export const NEPAL_DISTRICTS: NepalDistrict[] = [
  { id: 'kathmandu', name: { ne: 'काठमाडौं', en: 'Kathmandu' }, zone: 'hill', lat: 27.7172, lon: 85.324 },
  { id: 'kavre', name: { ne: 'काभ्रेपलाञ्चोक', en: 'Kavrepalanchok' }, zone: 'hill', lat: 27.6305, lon: 85.5612 },
  { id: 'chitwan', name: { ne: 'चितवन', en: 'Chitwan' }, zone: 'terai', lat: 27.6833, lon: 84.4333 },
  { id: 'kaski', name: { ne: 'कास्की (पोखरा)', en: 'Kaski (Pokhara)' }, zone: 'hill', lat: 28.2096, lon: 83.9856 },
  { id: 'morang', name: { ne: 'मोरङ (विराटनगर)', en: 'Morang (Biratnagar)' }, zone: 'terai', lat: 26.4525, lon: 87.2718 },
  { id: 'jhapa', name: { ne: 'झापा', en: 'Jhapa' }, zone: 'terai', lat: 26.6435, lon: 87.989 },
  { id: 'sunsari', name: { ne: 'सुनसरी', en: 'Sunsari' }, zone: 'terai', lat: 26.6667, lon: 87.1667 },
  { id: 'rupandehi', name: { ne: 'रूपन्देही (भैरहवा)', en: 'Rupandehi (Bhairahawa)' }, zone: 'terai', lat: 27.5065, lon: 83.4509 },
  { id: 'dang', name: { ne: 'दाङ', en: 'Dang' }, zone: 'terai', lat: 28.05, lon: 82.4833 },
  { id: 'banke', name: { ne: 'बाँके (नेपालगञ्ज)', en: 'Banke (Nepalgunj)' }, zone: 'terai', lat: 28.05, lon: 81.6167 },
  { id: 'kailali', name: { ne: 'कैलाली (धनगढी)', en: 'Kailali (Dhangadhi)' }, zone: 'terai', lat: 28.6986, lon: 80.5833 },
  { id: 'ilam', name: { ne: 'इलाम', en: 'Ilam' }, zone: 'hill', lat: 26.9094, lon: 87.9282 },
  { id: 'palpa', name: { ne: 'पाल्पा', en: 'Palpa' }, zone: 'hill', lat: 27.8667, lon: 83.55 },
  { id: 'dhading', name: { ne: 'धादिङ', en: 'Dhading' }, zone: 'hill', lat: 27.8667, lon: 84.9167 },
  { id: 'jumla', name: { ne: 'जुम्ला', en: 'Jumla' }, zone: 'mountain', lat: 29.275, lon: 82.1833 },
  { id: 'mustang', name: { ne: 'मुस्ताङ', en: 'Mustang' }, zone: 'mountain', lat: 28.7833, lon: 83.7333 },
];

/**
 * नेपालमा प्रतिबन्धित विषादीहरूको सन्दर्भ सूची (सिफारिस गर्न पूर्ण निषेध!)
 * Reference only — the app NEVER suggests these chemicals.
 */
export const BANNED_PESTICIDES_NEPAL: string[] = [
  'DDT', 'BHC', 'Aldrin', 'Dieldrin', 'Endrin', 'Chlordane', 'Heptachlor',
  'Mirex', 'Toxaphene', 'Lindane', 'Phosphamidon', 'Organomercury',
  'Methyl Parathion', 'Monocrotophos', 'Endosulfan', 'Phorate', 'Triazophos',
  'Carbofuran', 'Carbaryl', 'Dichlorvos', 'Benomyl', 'Carbendazim',
  'Propargite', 'Dicofol', 'Aluminium Phosphide (unregulated)',
];

/**
 * जग्गा नाप एकाइ रूपान्तरण (रोपनी, कठ्ठा, बिघा -> वर्ग मिटर)
 */
export const LAND_UNITS = {
  ropani: { label: { ne: 'रोपनी', en: 'Ropani' }, sqMeters: 508.74 },
  aana: { label: { ne: 'आना', en: 'Aana' }, sqMeters: 31.8 },
  kattha: { label: { ne: 'कठ्ठा', en: 'Kattha' }, sqMeters: 338.63 },
  bigha: { label: { ne: 'बिघा', en: 'Bigha' }, sqMeters: 6772.63 },
};

/**
 * आजको खेती सल्लाह (Home page daily tips)
 */
export const DAILY_TIPS: Array<BiText & DataMeta> = [
  {
    ne: 'घाम चर्को भएका बेला र पानी पर्ने सम्भावना हुँदा विषादी नछर्नुहोस्। बिहान वा साँझको समय राम्रो हुन्छ।',
    en: 'Do not spray during harsh noon sun or when rain is expected. Early morning or evening is best.',
    source: { ne: 'नमूना कृषि सल्लाह', en: 'Sample Farming Guide' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    ne: 'पहिले घरेलु उपाय (झोलमल, नीम) र बाली सफाइ अपनाउनुहोस्। रासायनिक विषादी अन्तिम विकल्प मात्र हो।',
    en: 'Use homemade solutions (Jholmal, neem) and clean fields first. Chemical spray is the last option.',
    source: { ne: 'नमूना एकीकृत शत्रुजीव व्यवस्थापन', en: 'Sample IPM Guide' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    ne: 'पातको तल्लो भाग हप्ताको एकपटक हेर्नुहोस्। सानो कीरा छिट्टै देखिएमा ठूलो नोक्सानी जोगिन्छ।',
    en: 'Check the underside of leaves once a week. Spotting pests early prevents big crop loss.',
    source: { ne: 'नमूना कृषि सल्लाह', en: 'Sample Farming Guide' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    ne: 'विषादी छरेपछि बट्टामा लेखिएको पर्खने दिन नपुगी तरकारी वा फल टिपेर नखानुहोस् र नबेच्नुहोस्।',
    en: 'After spraying, wait for the full waiting period on the label before picking or selling crops.',
    source: { ne: 'नमूना सुरक्षित विषादी गाइड', en: 'Sample Safe Spraying Guide' },
    lastChecked: '2026-12-01',
    verified: false,
  },
];

/**
 * सुरक्षित विषादी छर्ने नियम र पर्खने समय (Safe Spraying Guide)
 */
export const SAFE_SPRAYING_GUIDE = {
  poisoningWarning: {
    ne: 'विषादी खाएमा, आँखा वा छालामा लागेमा, वा रिङ्गटा लागेमा तुरुन्तै नजिकको अस्पताल वा स्वास्थ्य चौकी जानुहोस्। विषादीको बट्टा वा लेबल साथमा लैजानुहोस्।',
    en: 'If pesticide is swallowed, touches eyes/skin, or causes dizziness, go to the nearest hospital or health post immediately. Bring the bottle or label with you.',
  },
  steps: [
    {
      ne: 'पहिले हावा र मौसम हेर्नुहोस्: पानी पर्ने वा तेज हावा चलेको बेला विषादी नछर्नुहोस्।',
      en: 'Check wind and weather first: never spray during rain or strong wind.',
    },
    {
      ne: 'सुरक्षा पहिरन लगाउनुहोस्: मुख-नाक ढाक्ने मास्क, पञ्जा, लामो बाहुलाको लुगा, चस्मा र जुत्ता लगाउनुहोस्।',
      en: 'Wear protection: mask, gloves, long-sleeve clothes, eye cover, and boots.',
    },
    {
      ne: 'नापेर मात्र घोल्नुहोस्: बिर्को वा नाप्ने भाँडो प्रयोग गर्नुहोस्। मुखले फुक्ने वा हातले घोल्ने नगर्नुहोस्।',
      en: 'Measure accurately: use a proper cup/cap. Never blow into nozzles or mix by hand.',
    },
    {
      ne: 'हावाको दिशामा हिँडेर छर्नुहोस्: हावा आफ्नो अनुहारतिर आउने गरी कहिल्यै नछर्नुहोस्।',
      en: 'Walk with the wind: never spray against the wind toward your face.',
    },
    {
      ne: 'काम सकिएपछि: साबुन-पानीले हात, मुख र जिउ राम्रोसँग धुनुहोस्। छरेको लुगा छुट्टै धुनुहोस्।',
      en: 'After spraying: wash hands, face, and body well with soap. Wash spray clothes separately.',
    },
    {
      ne: 'बट्टा र भण्डारण: बच्चा र गाईवस्तुले नभेट्ने ताल्चा लगाएको ठाउँमा राख्नुहोस्। खाली बट्टा पानीमा नफाल्नुहोस्।',
      en: 'Storage: lock away from children and livestock. Never dump empty bottles in streams.',
    },
  ],
  waitingRules: {
    ne: 'काट्नु अघिको पर्खने समय (PHI): रासायनिक वा जैविक विषादी छरेपछि बट्टामा लेखिएको निश्चित दिन नपुगी तरकारी टिप्नु हुँदैन। घरेलु झोलमल वा नीमको झोल छरेपछि कम्तीमा २–३ दिन पर्खेर सफा पानीले पखालेर प्रयोग गर्नुहोस्।',
    en: 'Waiting period before harvest (PHI): wait the exact days written on the label before picking. After homemade Jholmal or neem spray, wait at least 2–3 days and wash produce cleanly.',
  },
  source: { ne: 'नमूना सुरक्षित कृषि गाइड (प्रमाणित छैन)', en: 'Sample Safe Farming Guide (not verified)' },
  lastChecked: '2026-12-01',
  verified: false,
};

/**
 * बाली र बिरुवाहरूको सूची (Plants Database)
 * नोट: सबै दर, रोग व्यवस्थापन, र विषादी मात्रा नमूना (not verified) हुन्।
 */
export const PLANTS: PlantRecord[] = [
  {
    id: 'tomato',
    name: { ne: 'गोलभेडा', en: 'Tomato' },
    category: 'vegetable',
    imageUrl: '/src/assets/images/plant_tomato_1798012902938.jpg',
    illustrationKey: 'tomato',
    shortNote: {
      ne: 'नेपालको पहाड र तराईमा लोकप्रिय तरकारी। टनेल र खुला खेत दुवैमा फल्छ।',
      en: 'Popular crop in Nepal hills and Terai. Grows in open fields and poly-tunnels.',
    },
    seedRateKgPerRopani: 0.015,
    seedVarieties: [
      { ne: 'सृजना', en: 'Srijana', note: { ne: 'टनेल र ओसिलो पहाडका लागि नमूना जात', en: 'Sample variety for tunnels & hills' } },
      { ne: 'मनिषा', en: 'Manisha', note: { ne: 'मध्य पहाड र तराईका लागि नमूना जात', en: 'Sample variety for mid-hills & Terai' } },
      { ne: 'पुसा रुबी', en: 'Pusa Ruby', note: { ne: 'खुला खेतीका लागि नमूना जात', en: 'Sample open-field variety' } },
    ],
    seasonSummary: {
      ne: 'पहाड: फागुन–साउन (रोपाइँ), तराई: असोज–मंसिर।',
      en: 'Hills: Feb–Jul planting; Terai: Sep–Nov.',
    },
    soilSummary: {
      ne: 'पानी नजम्ने दोमट माटो, गोबरमल प्रशस्त भएको (pH 6.0–6.8)।',
      en: 'Well-drained loamy soil rich in compost (pH 6.0–6.8).',
    },
    waterStages: [
      {
        stage: 'seedling',
        stageLabel: { ne: 'बिरुवा अवस्था', en: 'Seedling' },
        frequency: { ne: 'बिहान हल्का पानी, हरेक १–२ दिनमा', en: 'Light morning watering every 1–2 days' },
        amountNote: { ne: 'माटो ओसिलो राख्नुहोस्, पानी जम्न नदिनुहोस्।', en: 'Keep soil moist, never waterlogged.' },
        soilNote: { ne: 'जरा नकुहियोस् भन्न निकास राम्रो बनाउनुहोस्।', en: 'Good drainage prevents root rot.' },
        seasonNote: { ne: 'गर्मीमा साँझ, चिसोमा बिहान पानी दिनुहोस्।', en: 'Evening in summer, morning in cool weather.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'growing',
        stageLabel: { ne: 'बढ्ने अवस्था', en: 'Growing' },
        frequency: { ne: 'हरेक ३–५ दिनमा (वर्षा नहुँदा)', en: 'Every 3–5 days (without rain)' },
        amountNote: { ne: 'बोटको फेदमा पानी दिनुहोस्, पात नभिजाउनुहोस्।', en: 'Water at base, avoid wetting leaves.' },
        soilNote: { ne: 'पराल वा सुकेको घाँसले छापो (mulch) हाल्दा चिस्यान टिक्छ।', en: 'Mulch with straw to hold moisture.' },
        seasonNote: { ne: 'हावा कम हुँदा बिहान पानी दिनुहोस्।', en: 'Water in calm morning hours.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'flowering',
        stageLabel: { ne: 'फूल र फल लाग्ने', en: 'Flowering & Fruiting' },
        frequency: { ne: 'हरेक २–४ दिनमा नियमित', en: 'Regularly every 2–4 days' },
        amountNote: { ne: 'पानी धेरै घटबढ भए फल फुट्न वा फूल झर्न सक्छ।', en: 'Uneven watering causes fruit cracking or flower drop.' },
        soilNote: { ne: 'माटोमा हल्का चिस्यान सधैं राख्नुहोस्।', en: 'Maintain steady soil moisture.' },
        seasonNote: { ne: 'चर्को गर्मीमा बिहान-साँझ हल्का सिँचाइ।', en: 'Light morning/evening irrigation in peak heat.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'harvest',
        stageLabel: { ne: 'काट्ने/टिपने बेला', en: 'Harvest' },
        frequency: { ne: 'हरेक ५–७ दिनमा कम पानी', en: 'Light watering every 5–7 days' },
        amountNote: { ne: 'फल टिप्नु २ दिन अगाडि पानी घटाउँदा फल दरो हुन्छ।', en: 'Reduce water 2 days before picking for firmer fruit.' },
        soilNote: { ne: 'ओसिलो धेरै भए फल चाँडै कुहिन्छ।', en: 'Excess wetness causes early rot.' },
        seasonNote: { ne: 'बिहान शीत सुकेपछि टिप्नु राम्रो।', en: 'Harvest in morning after dew dries.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    pestsAndDiseases: [
      {
        id: 'tomato-late-blight',
        name: { ne: 'डढुवा रोग (Late Blight)', en: 'Late Blight' },
        kind: 'disease',
        symptoms: {
          ne: 'पात र डाँठमा काला-खैरा भिजेका दाग, तल्लो भागमा सेतो ढुसी।',
          en: 'Dark water-soaked spots on leaves/stems, white fuzz underneath.',
        },
        prevention: {
          ne: 'पानी नजम्ने खेत, हावा खेल्ने दूरी, तलका पुराना पात हटाउने, टनेल प्रयोग।',
          en: 'Drain field well, space plants for air, prune lower leaves, use shelter/tunnel.',
        },
        naturalFirst: {
          ne: 'रोग लागेका पात तुरुन्त टिपेर जलाउने वा पुर्ने। झोलमल र खरानीको हल्का प्रयोग।',
          en: 'Remove and destroy sick leaves right away. Try light wood-ash & Jholmal prevention.',
        },
        allowedPesticideId: 'tomato-copper',
        source: { ne: 'नमूना रोग गाइड', en: 'Sample Disease Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        id: 'tomato-borer',
        name: { ne: 'फलको गवारो कीरा', en: 'Fruit Borer' },
        kind: 'pest',
        symptoms: {
          ne: 'फलमा प्वाल र हरियो वा खैरो लार्भा भित्र देखिने।',
          en: 'Holes in fruit with green or brown caterpillar inside.',
        },
        prevention: {
          ne: 'खेत वरिपरि सयपत्री फूल लगाउने, फेरोमोन पासो राख्ने, प्वाल परेको फल जम्मा गरी नष्ट गर्ने।',
          en: 'Plant marigold borders, set pheromone traps, pick and destroy bored fruits.',
        },
        naturalFirst: {
          ne: 'नीमको झोल साँझको बेला छर्ने। कीरा देखिए हातले टिपेर नष्ट गर्ने।',
          en: 'Spray neem solution in the evening. Hand-pick visible larvae.',
        },
        allowedPesticideId: 'tomato-bt',
        source: { ne: 'नमूना कीरा गाइड', en: 'Sample Pest Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    fertiliser: {
      basal: {
        ne: 'जग्गा तयार गर्दा राम्ररी कुहिएको गोबरमल १००० केजी र डीएपी + पोटास प्रति रोपनी।',
        en: 'At land prep: 1000 kg well-rotted compost plus DAP & Potash per ropani.',
      },
      topDress: {
        ne: 'रोपेको २५ र ५० दिनमा युरिया २ भागमा बाँडेर फेद नजिक हालेर हल्का गोडमेल।',
        en: 'At 25 and 50 days after transplant, split Urea around base and lightly hoe.',
      },
      organicPerRopaniKg: 1000,
      ureaPerRopaniKg: 6,
      dapPerRopaniKg: 5,
      potashPerRopaniKg: 3,
      note: { ne: 'माटो परीक्षण गरेर मात्र यकिन मलको मात्रा हाल्नु राम्रो।', en: 'Soil test gives the most accurate fertiliser dose.' },
      source: { ne: 'नमूना मल तालिका (प्रमाणित छैन)', en: 'Sample Fertiliser Schedule (not verified)' },
      lastChecked: '2026-12-01',
      verified: false,
    },
    allowedPesticides: [
      {
        id: 'tomato-bt',
        name: { ne: 'ब्याक्टेरियाजन्य जैविक विषादी (Bt)', en: 'Bacillus thuringiensis (Bt)' },
        activeIngredient: 'Bacillus thuringiensis kurstaki',
        type: 'biological',
        target: { ne: 'गवारो र पात खाने लार्भा', en: 'Fruit borer & caterpillars' },
        dosePerLiter: '2 g/L',
        doseValue: 2,
        doseUnit: 'g',
        waitingPeriodDays: 2,
        safetyNote: { ne: 'साँझको समयमा छर्नुहोस्। बट्टाको लेबल अनिवार्य पढ्नुहोस्।', en: 'Spray in evening. Always read the bottle label.' },
        source: { ne: 'नमूना जैविक विषादी सूची', en: 'Sample Bio-pesticide List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        id: 'tomato-copper',
        name: { ne: 'कपर अक्सिक्लोराइड (Copper Oxychloride 50% WP)', en: 'Copper Oxychloride 50% WP' },
        activeIngredient: 'Copper Oxychloride',
        type: 'chemical_allowed',
        target: { ne: 'डढुवा र ढुसीजन्य रोग (नियन्त्रण)', en: 'Blight & fungal spots' },
        dosePerLiter: '2.5 g/L',
        doseValue: 2.5,
        doseUnit: 'g',
        waitingPeriodDays: 7,
        safetyNote: { ne: 'पञ्जा र मास्क लगाउनुहोस्। टिप्नु ७ दिन अघिबाट नछर्नुहोस्।', en: 'Wear gloves & mask. Stop spraying 7 days before harvest.' },
        source: { ne: 'नमूना अधिकृत विषादी सूची', en: 'Sample Allowed List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    storageAfterHarvest: {
      ne: 'हल्का रातो फल प्लास्टिक क्रेटमा हावा खेल्ने चिसो छायाँदार ठाउँमा राख्नुहोस्। थिचिएर कुहिने भएकाले बोरामा नकोच्नुहोस्।',
      en: 'Keep firm breaker fruits in ventilated crates in cool shade. Do not pack tight in sacks.',
    },
    durationDays: 110,
    timeline: [
      { dayOffset: 0, category: 'sowing', title: { ne: 'बिरुवा सार्ने / रोप्ने', en: 'Transplant Seedlings' }, detail: { ne: 'गोबरमल हालेर तयार पारेको ड्याङमा बिरुवा सार्नुहोस्।', en: 'Plant in compost-enriched raised beds.' } },
      { dayOffset: 3, category: 'water', title: { ne: 'हल्का सिँचाइ', en: 'Light Watering' }, detail: { ne: 'बिरुवाको फेदमा पानी दिनुहोस्।', en: 'Water gently at plant base.' } },
      { dayOffset: 15, category: 'pest', title: { ne: 'पहिलो पात जाँच', en: 'First Leaf Check' }, detail: { ne: 'लाही वा सेतो झिँगा हेर्नुहोस्, झोलमल तयार पार्नुहोस्।', en: 'Check for aphids/whiteflies; prepare Jholmal.' } },
      { dayOffset: 25, category: 'fertiliser', title: { ne: 'पहिलो टप ड्रेसिङ', en: 'First Top Dress' }, detail: { ne: 'आधा युरिया र गोडमेल गर्नुहोस्।', en: 'Apply first split Urea and lightly hoe.' } },
      { dayOffset: 45, category: 'pest', title: { ne: 'फूल र डढुवा जाँच', en: 'Flower & Blight Check' }, detail: { ne: 'तल्लो पुराना पात हटाउनुहोस्, हावा खेल्न दिनुहोस्।', en: 'Prune lower leaves for airflow.' } },
      { dayOffset: 50, category: 'fertiliser', title: { ne: 'दोस्रो मल / गोडमेल', en: 'Second Fertiliser' }, detail: { ne: 'बाँकी युरिया र झोलमल प्रयोग गर्नुहोस्।', en: 'Apply remaining Urea & organic boost.' } },
      { dayOffset: 80, category: 'harvest', title: { ne: 'पहिलो टिपाइ सुरु', en: 'First Harvest Starts' }, detail: { ne: 'बिहान शीत सुकेपछि फल टिप्नुहोस्।', en: 'Pick mature fruits after morning dew.' } },
    ],
    source: { ne: 'नमूना बाली डेटा (प्रमाणित छैन)', en: 'Sample Crop Data (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'rice',
    name: { ne: 'धान', en: 'Paddy Rice' },
    category: 'grain',
    imageUrl: '/src/assets/images/plant_rice_1798012900251.jpg',
    illustrationKey: 'rice',
    shortNote: {
      ne: 'नेपालको मुख्य खाद्यान्न बाली। वर्षायाम र सिञ्चित खेतमा लगाइन्छ।',
      en: 'Staple grain crop of Nepal, grown in monsoon and irrigated fields.',
    },
    seedRateKgPerRopani: 2.5,
    seedVarieties: [
      { ne: 'खुमल-४', en: 'Khumal-4', note: { ne: 'मध्य पहाडका लागि नमूना जात', en: 'Sample mid-hill variety' } },
      { ne: 'सावित्री', en: 'Sabitri', note: { ne: 'तराईका लागि नमूना जात', en: 'Sample Terai variety' } },
      { ne: 'राधा-४', en: 'Radha-4', note: { ne: 'सुक्खा सहने नमूना जात', en: 'Sample drought-tolerant variety' } },
    ],
    seasonSummary: {
      ne: 'ब्याड: जेठ–असार, रोपाइँ: असार–साउन, काट्ने: कात्तिक–मंसिर।',
      en: 'Seedbed: May–Jun, Transplant: Jun–Jul, Harvest: Oct–Nov.',
    },
    soilSummary: {
      ne: 'पानी अडिने चिम्ट्याइलो वा दोमट माटो।',
      en: 'Clay loam soil that holds water well.',
    },
    waterStages: [
      {
        stage: 'seedling',
        stageLabel: { ne: 'ब्याड / बिरुवा अवस्था', en: 'Seedling' },
        frequency: { ne: 'हल्का चिस्यान सधैं राख्नुहोस्', en: 'Keep soil consistently wet' },
        amountNote: { ne: 'बेर्ना सार्दा २–३ से.मि. पानी ठीक हुन्छ।', en: '2–3 cm water during transplanting.' },
        soilNote: { ne: 'बेर्ना डुब्ने गरी धेरै पानी नराख्नुहोस्।', en: 'Avoid submerging young seedlings.' },
        seasonNote: { ne: 'मनसुनको पानीलाई आली बाँधेर रोक्नुहोस्।', en: 'Strengthen bunds to hold rain.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'growing',
        stageLabel: { ne: 'गाँज हाल्ने बेला', en: 'Tillering' },
        frequency: { ne: '३–५ से.मि. पानी अड्याउनुहोस्', en: 'Keep 3–5 cm standing water' },
        amountNote: { ne: 'माटो फाट्ने गरी सुक्न नदिनुहोस्।', en: 'Do not let soil crack dry.' },
        soilNote: { ne: 'गोडमेल र मल हाल्नु अघि अलि पानी घटाउन सकिन्छ।', en: 'Lower water slightly during weeding & top dress.' },
        seasonNote: { ne: 'वर्षा नभए साताको १–२ पटक सिँचाइ।', en: 'Irrigate 1–2 times weekly if dry.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'flowering',
        stageLabel: { ne: 'बाला पसाउने / दूध पस्ने', en: 'Flowering & Milk Stage' },
        frequency: { ne: 'नियमित पानी अनिवार्य', en: 'Steady water is critical' },
        amountNote: { ne: 'यो बेला पानी कम भए धान भूस (पुस) हुन्छ।', en: 'Water stress now leads to empty grains.' },
        soilNote: { ne: 'खेत ओसिलो-भिजेको राख्नुहोस्।', en: 'Keep field continuously damp.' },
        seasonNote: { ne: 'असोजमा पानी नपरे सिँचाइको जोहो गर्नुहोस्।', en: 'Arrange irrigation if October is dry.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'harvest',
        stageLabel: { ne: 'पाक्ने र काट्ने बेला', en: 'Harvest' },
        frequency: { ne: 'काट्नु १०–१४ दिन अघि पानी सुकाउनुहोस्', en: 'Drain field 10–14 days before harvest' },
        amountNote: { ne: 'खेत सुक्दा दाना राम्रो पाक्छ र काट्न सजिलो हुन्छ।', en: 'Dry field helps uniform ripening.' },
        soilNote: { ne: 'ओसिलो खेतमा काट्दा धान कुहिन सक्छ।', en: 'Wet harvesting causes spoilage.' },
        seasonNote: { ne: 'घाम लागेको दिन काटेर सुकाउनुहोस्।', en: 'Harvest on sunny days and dry well.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    pestsAndDiseases: [
      {
        id: 'rice-blast',
        name: { ne: 'मरुवा रोग (Blast)', en: 'Rice Blast' },
        kind: 'disease',
        symptoms: {
          ne: 'पातमा आँखा जस्ता खैरा-खरानी दाग, घाँटी भाँचिएर बाला सुक्ने।',
          en: 'Eye-shaped gray-brown leaf spots; neck rot dries panicles.',
        },
        prevention: {
          ne: 'रोग अवरोधक बीउ, धेरै युरिया एकैचोटि नहाल्ने, खेतको दूरी ठीक राख्ने।',
          en: 'Use resistant seed, avoid excess Urea at once, maintain spacing.',
        },
        naturalFirst: {
          ne: 'सन्तुलित मल र स्वस्थ बीउ। पातमा सुरुवात देखिँदै गोडमेल र पानी सन्तुलन।',
          en: 'Balanced compost/nutrients and proper field drainage.',
        },
        source: { ne: 'नमूना रोग गाइड', en: 'Sample Disease Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        id: 'rice-stem-borer',
        name: { ne: 'गवारो कीरा', en: 'Stem Borer' },
        kind: 'pest',
        symptoms: {
          ne: 'गाभो सुकेर आउने (Dead heart) र सेतो भुस बाला (White head)।',
          en: 'Dead center shoots and empty white panicles.',
        },
        prevention: {
          ne: 'बत्तिको पासो (light trap) राख्ने, बिरुवाको टुप्पामा अण्डा देखिए हटाउने।',
          en: 'Use light traps and snip egg masses on leaf tips.',
        },
        naturalFirst: {
          ne: 'खेतमा मित्र कीरा जोगाउन सुरुमै रासायनिक विषादी नछर्नुहोस्। नीमको झोल प्रयोग।',
          en: 'Protect beneficial insects by avoiding early sprays. Try neem spray.',
        },
        allowedPesticideId: 'rice-neem',
        source: { ne: 'नमूना कीरा गाइड', en: 'Sample Pest Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    fertiliser: {
      basal: {
        ne: 'हिल्याउँदा गोबरमल ३००–५०० केजी, डीएपी र पोटास प्रति रोपनी।',
        en: 'At puddling: 300–500 kg compost plus DAP & Potash per ropani.',
      },
      topDress: {
        ne: 'रोपेको २५ र ५० दिनमा युरिया २ पटक बाँडेर छर्नुहोस्।',
        en: 'Split Urea top-dressing at 25 and 50 days after transplanting.',
      },
      organicPerRopaniKg: 400,
      ureaPerRopaniKg: 5,
      dapPerRopaniKg: 3,
      potashPerRopaniKg: 2,
      note: { ne: 'धेरै युरिया हाले रोग र कीरा छिटो लाग्छ।', en: 'Too much Urea invites pests and blast disease.' },
      source: { ne: 'नमूना मल तालिका (प्रमाणित छैन)', en: 'Sample Fertiliser Schedule (not verified)' },
      lastChecked: '2026-12-01',
      verified: false,
    },
    allowedPesticides: [
      {
        id: 'rice-neem',
        name: { ne: 'नीमजन्य विषादी (Azadirachtin 0.15% EC)', en: 'Neem Oil (Azadirachtin 0.15% EC)' },
        activeIngredient: 'Azadirachtin',
        type: 'biological',
        target: { ne: 'गवारो र पात बेरुवा कीरा', en: 'Stem borer & leaf folder' },
        dosePerLiter: '3 ml/L',
        doseValue: 3,
        doseUnit: 'ml',
        waitingPeriodDays: 3,
        safetyNote: { ne: 'साँझको बेला छर्नुहोस्, माछा र मौरीका लागि तुलनात्मक सुरक्षित।', en: 'Spray in evening; safer for beneficial insects.' },
        source: { ne: 'नमूना जैविक विषादी सूची', en: 'Sample Bio-pesticide List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    storageAfterHarvest: {
      ne: 'धानलाई घाममा राम्ररी सुकाएर (करिब १२–१३% चिस्यान, टोक्दा कट्ट फुटेमा) ओभानो बोरा वा भकारीमा राख्नुहोस्।',
      en: 'Sun-dry thoroughly until grain cracks cleanly when bitten, then store in dry sacks or bins.',
    },
    durationDays: 135,
    timeline: [
      { dayOffset: 0, category: 'sowing', title: { ne: 'धान रोपाइँ', en: 'Transplant Paddy' }, detail: { ne: 'हिल्याएर आधार मल सहित रोप्नुहोस्।', en: 'Transplant with basal compost and fertiliser.' } },
      { dayOffset: 20, category: 'pest', title: { ne: 'गोडमेल र कीरा जाँच', en: 'Weeding & Pest Check' }, detail: { ne: 'झार गोड्नुहोस् र गाभो सुकेको छ कि हेर्नुहोस्।', en: 'Weed field and inspect stems for dead hearts.' } },
      { dayOffset: 25, category: 'fertiliser', title: { ne: 'पहिलो युरिया टप ड्रेसिङ', en: 'First Urea Split' }, detail: { ne: 'गाँज हाल्ने बेला आधा युरिया छर्नुहोस्।', en: 'Apply first half Urea during tillering.' } },
      { dayOffset: 50, category: 'fertiliser', title: { ne: 'दोस्रो युरिया टप ड्रेसिङ', en: 'Second Urea Split' }, detail: { ne: 'बाला पसाउनु अघि बाँकी युरिया दिनुहोस्।', en: 'Apply remaining Urea before panicle initiation.' } },
      { dayOffset: 85, category: 'water', title: { ne: 'दूध पस्ने बेला पानी', en: 'Milk Stage Water' }, detail: { ne: 'खेतमा चिस्यान कायम राख्नुहोस्।', en: 'Keep soil moist during grain filling.' } },
      { dayOffset: 120, category: 'water', title: { ne: 'पानी सुकाउने', en: 'Drain Field' }, detail: { ne: 'काट्नु २ हप्ता अघि खेतको पानी कटाउनुहोस्।', en: 'Drain standing water 2 weeks before harvest.' } },
      { dayOffset: 135, category: 'harvest', title: { ne: 'धान काट्ने', en: 'Harvest Paddy' }, detail: { ne: 'बाला पहेँलो भई दाना दरो भएपछि काट्नुहोस्।', en: 'Cut when panicles turn golden.' } },
    ],
    source: { ne: 'नमूना बाली डेटा (प्रमाणित छैन)', en: 'Sample Crop Data (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'maize',
    name: { ne: 'मकै', en: 'Maize' },
    category: 'grain',
    imageUrl: '/src/assets/images/plant_maize_1798012902955.jpg',
    illustrationKey: 'maize',
    shortNote: {
      ne: 'पहाड र तराईमा व्यापक खेती हुने खाद्यान्न र पशु आहार बाली।',
      en: 'Widely grown staple grain and fodder crop across hills and Terai.',
    },
    seedRateKgPerRopani: 1.0,
    seedVarieties: [
      { ne: 'मनकामना-३', en: 'Manakamana-3', note: { ne: 'पहाडका लागि नमूना जात', en: 'Sample hill variety' } },
      { ne: 'रामपुर कम्पोजिट', en: 'Rampur Composite', note: { ne: 'तराईका लागि नमूना जात', en: 'Sample Terai variety' } },
    ],
    seasonSummary: {
      ne: 'पहाड: फागुन–वैशाख, तराई (हिउँदे): असोज–कात्तिक।',
      en: 'Hills: Feb–Apr; Terai winter: Sep–Oct.',
    },
    soilSummary: {
      ne: 'पानी नजम्ने मलिलो बलौटे दोमट माटो।',
      en: 'Fertile, well-drained sandy loam soil.',
    },
    waterStages: [
      {
        stage: 'seedling',
        stageLabel: { ne: 'उम्रने / बिरुवा अवस्था', en: 'Seedling' },
        frequency: { ne: 'माटो हेरेर ७–१० दिनमा', en: 'Every 7–10 days as needed' },
        amountNote: { ne: 'पानी जमेमा बिरुवा पहेँलो हुन्छ।', en: 'Waterlogging turns seedlings yellow.' },
        soilNote: { ne: 'निकास कुलो सफा राख्नुहोस्।', en: 'Keep drainage channels clear.' },
        seasonNote: { ne: 'चैत–वैशाखको सुख्खामा हल्का सिँचाइ।', en: 'Light water in dry spring.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'growing',
        stageLabel: { ne: 'घुँडासम्म बढ्ने बेला', en: 'Knee-High Growth' },
        frequency: { ne: '१०–१२ दिनमा (वर्षा नहुँदा)', en: 'Every 10–12 days without rain' },
        amountNote: { ne: 'गोडमेल गरेर उकेरा दिँदा बोट ढल्दैन।', en: 'Earth up soil around stalks so plants stay firm.' },
        soilNote: { ne: 'छापो प्रयोग गर्दा चिस्यान रहन्छ।', en: 'Mulch retains soil moisture.' },
        seasonNote: { ne: 'वर्षायाममा सिँचाइ चाहिँदैन।', en: 'Usually rainfed in monsoon.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'flowering',
        stageLabel: { ne: 'जुँगा आउने / घोगा लाग्ने', en: 'Tasseling & Silking' },
        frequency: { ne: 'सिँचाइको सबैभन्दा महत्त्वपूर्ण समय', en: 'Most critical watering stage' },
        amountNote: { ne: 'पानी कम भए दाना राम्रो भरिँदैन।', en: 'Dryness now causes poor grain filling.' },
        soilNote: { ne: 'जरामा चिस्यान राख्नुहोस्।', en: 'Keep root zone moist.' },
        seasonNote: { ne: 'सुख्खा चलेमा अनिवार्य सिँचाइ गर्नुहोस्।', en: 'Irrigate immediately if dry spell hits.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'harvest',
        stageLabel: { ne: 'घोगा पाक्ने बेला', en: 'Harvest' },
        frequency: { ne: 'सिँचाइ बन्द गर्नुहोस्', en: 'Stop irrigation' },
        amountNote: { ne: 'खोस्टा खैरो-सुकेको भएपछि भाँच्नुहोस्।', en: 'Harvest when husks turn dry and brown.' },
        soilNote: { ne: 'ओसिलो हुँदा ढुसी लाग्न सक्छ।', en: 'High moisture risks mold.' },
        seasonNote: { ne: 'राम्रो घाम लागेको बेला भित्र्याउनुहोस्।', en: 'Store after sunny drying.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    pestsAndDiseases: [
      {
        id: 'maize-faw',
        name: { ne: 'अमेरिकी फौजी कीरा (Fall Armyworm)', en: 'Fall Armyworm' },
        kind: 'pest',
        symptoms: {
          ne: 'पातमा प्वाल, गुभो भित्र खस्रा धुलो जस्तो विष्ठा।',
          en: 'Ragged holes on leaves and sawdust-like frass inside whorl.',
        },
        prevention: {
          ne: 'खेत नियमित हेर्नुहोस्, अण्डा र साना लार्भा कुल्चेर नष्ट गर्नुहोस्।',
          en: 'Scout regularly; crush egg masses and young larvae.',
        },
        naturalFirst: {
          ne: 'बालुवा र खरानीको मिसावट गुभोमा हल्का राख्ने। नीमको झोल साँझमा छर्ने।',
          en: 'Place light sand/ash pinch in whorl or spray neem solution in evening.',
        },
        allowedPesticideId: 'maize-bt',
        source: { ne: 'नमूना कीरा गाइड', en: 'Sample Pest Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    fertiliser: {
      basal: {
        ne: 'जोत्दा गोबरमल ४००–५०० केजी, डीएपी र पोटास प्रति रोपनी।',
        en: 'At land prep: 400–500 kg compost plus DAP & Potash per ropani.',
      },
      topDress: {
        ne: 'घुँडासम्म आउँदा र फूल फुल्नु अघि युरिया बाँडेर उकेरा दिनुहोस्।',
        en: 'Apply split Urea at knee-high stage and before tasseling.',
      },
      organicPerRopaniKg: 450,
      ureaPerRopaniKg: 5,
      dapPerRopaniKg: 4,
      potashPerRopaniKg: 2,
      note: { ne: 'कोसेबाली (भटमास/बोडी) सँग घुसुवा खेती गर्दा माटो बलियो हुन्छ।', en: 'Intercrop with beans/soybeans to enrich soil.' },
      source: { ne: 'नमूना मल तालिका (प्रमाणित छैन)', en: 'Sample Fertiliser Schedule (not verified)' },
      lastChecked: '2026-12-01',
      verified: false,
    },
    allowedPesticides: [
      {
        id: 'maize-bt',
        name: { ne: 'ब्याक्टेरियाजन्य जैविक विषादी (Bt)', en: 'Bacillus thuringiensis (Bt)' },
        activeIngredient: 'Bacillus thuringiensis',
        type: 'biological',
        target: { ne: 'फौजी कीरा र गवारो (सानो लार्भा)', en: 'Young armyworm & borer larvae' },
        dosePerLiter: '2 g/L',
        doseValue: 2,
        doseUnit: 'g',
        waitingPeriodDays: 2,
        safetyNote: { ne: 'गुभोतिर पर्ने गरी साँझपख छर्नुहोस्।', en: 'Direct spray toward the whorl in the evening.' },
        source: { ne: 'नमूना जैविक विषादी सूची', en: 'Sample Bio-pesticide List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    storageAfterHarvest: {
      ne: 'दाना राम्ररी घाममा सुकाई हावा नपस्ने थैला (हर्मेटिक ब्याग) वा ओभानो भकारीमा राख्दा घुन कम लाग्छ।',
      en: 'Dry thoroughly and store in airtight/hermetic bags to prevent weevils.',
    },
    durationDays: 120,
    timeline: [
      { dayOffset: 0, category: 'sowing', title: { ne: 'मकै छर्ने / रोप्ने', en: 'Sow Maize' }, detail: { ne: 'लाइनमा उचित दूरी राखेर बीउ रोप्नुहोस्।', en: 'Sow seeds in spaced rows.' } },
      { dayOffset: 20, category: 'pest', title: { ne: 'फौजी कीरा जाँच', en: 'Armyworm Check' }, detail: { ne: 'गुभो र पातमा प्वाल हेर्नुहोस्।', en: 'Inspect leaves and whorl for damage.' } },
      { dayOffset: 30, category: 'fertiliser', title: { ne: 'पहिलो गोडमेल र युरिया', en: 'First Hoe & Urea' }, detail: { ne: 'बोट घुँडासम्म हुँदा उकेरा दिनुहोस्।', en: 'Top-dress Urea and earth up stalks.' } },
      { dayOffset: 60, category: 'fertiliser', title: { ne: 'दोस्रो युरिया र सिँचाइ', en: 'Second Urea & Water' }, detail: { ne: 'जुँगा आउनु अघि चिस्यान सुनिश्चित गर्नुहोस्।', en: 'Ensure moisture before tasseling.' } },
      { dayOffset: 120, category: 'harvest', title: { ne: 'मकै भाँच्ने', en: 'Harvest Ears' }, detail: { ne: 'खोस्टा सुकेपछि भाँचेर सुकाउनुहोस्।', en: 'Harvest dry husks and sun-dry.' } },
    ],
    source: { ne: 'नमूना बाली डेटा (प्रमाणित छैन)', en: 'Sample Crop Data (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'potato',
    name: { ne: 'आलु', en: 'Potato' },
    category: 'vegetable',
    imageUrl: '/src/assets/images/plant_potato_1798012903639.jpg',
    illustrationKey: 'potato',
    shortNote: {
      ne: 'पहाडदेखि तराईसम्म नगदे र खाद्यान्न दुवैका रूपमा लगाइने मुख्य बाली।',
      en: 'Major cash and food crop grown from high hills to Terai.',
    },
    seedRateKgPerRopani: 75,
    seedVarieties: [
      { ne: 'खुमल सेतो-१', en: 'Khumal Seto-1', note: { ne: 'पहाडका लागि नमूना जात', en: 'Sample hill variety' } },
      { ne: 'जनकदेव', en: 'Janakdev', note: { ne: 'रातो दाना नमूना जात', en: 'Sample red-skin variety' } },
      { ne: 'कार्डिनल', en: 'Cardinal', note: { ne: 'तराईका लागि नमूना जात', en: 'Sample Terai variety' } },
    ],
    seasonSummary: {
      ne: 'तराई: कात्तिक–मंसिर, मध्य पहाड: भदौ–असोज वा माघ–फागुन।',
      en: 'Terai: Oct–Nov; Mid-hills: Aug–Sep or Jan–Feb.',
    },
    soilSummary: {
      ne: 'खुुकुलो, बलौटे दोमट र पानी नजम्ने माटो।',
      en: 'Loose, sandy loam, well-drained soil.',
    },
    waterStages: [
      {
        stage: 'seedling',
        stageLabel: { ne: 'उम्रने अवस्था', en: 'Sprouting' },
        frequency: { ne: 'हल्का चिस्यान राख्नुहोस्', en: 'Keep lightly moist' },
        amountNote: { ne: 'धेरै पानी जमेमा बीउ कुहिन्छ।', en: 'Excess water rots seed tubers.' },
        soilNote: { ne: 'ड्याङ अग्लो बनाउनुहोस्।', en: 'Use raised ridges for drainage.' },
        seasonNote: { ne: 'चिसोमा बिहान घाम लागेपछि सिँचाइ।', en: 'Water mid-morning in cool weather.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'growing',
        stageLabel: { ne: 'पात र डाँठ बढ्ने', en: 'Growing' },
        frequency: { ne: 'हरेक ७–१० दिनमा', en: 'Every 7–10 days' },
        amountNote: { ne: 'उकेरा दिएपछि हल्का पानी दिनुहोस्।', en: 'Water gently after earthing up.' },
        soilNote: { ne: 'माटो कडा हुन नदिनुहोस्।', en: 'Keep soil loose for tubers.' },
        seasonNote: { ne: 'तुसारो पर्ने समयमा हल्का चिस्यान उपयोगी हुन्छ।', en: 'Light moisture helps in frost-prone areas.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'flowering',
        stageLabel: { ne: 'फूल र दाना लाग्ने', en: 'Tuber Formation' },
        frequency: { ne: 'हरेक ६–८ दिनमा नियमित', en: 'Regularly every 6–8 days' },
        amountNote: { ne: 'नियमित पानीले दाना ठूलो र चिल्लो हुन्छ।', en: 'Steady water gives smooth, larger tubers.' },
        soilNote: { ne: 'आलुको दाना माटोले राम्रो छोप्नुहोस्।', en: 'Keep tubers fully covered with soil.' },
        seasonNote: { ne: 'पात नभिज्ने गरी कुलोबाट पानी दिनुहोस्।', en: 'Irrigate via furrows to keep leaves dry.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'harvest',
        stageLabel: { ne: 'खन्ने बेला', en: 'Harvest' },
        frequency: { ne: 'खन्नु १०–१२ दिन अघि पानी रोक्नुहोस्', en: 'Stop water 10–12 days before digging' },
        amountNote: { ne: 'बोक्रा दरो भएपछि खन्दा कम बिग्रिन्छ।', en: 'Skin sets firmer before harvest.' },
        soilNote: { ne: 'ओभानो माटोमा खन्दा सफा आलु निस्कन्छ।', en: 'Dry soil keeps tubers clean.' },
        seasonNote: { ne: 'खनेर घाममा होइन, हावा चल्ने छायाँमा सुकाउनुहोस्।', en: 'Cure in airy shade, not direct hot sun.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    pestsAndDiseases: [
      {
        id: 'potato-blight',
        name: { ne: 'पछौटे डढुवा (Late Blight)', en: 'Late Blight' },
        kind: 'disease',
        symptoms: {
          ne: 'पातमा पानीले भिजेको जस्तो खैरो दाग र बिहान सेतो ढुसी।',
          en: 'Water-soaked brown spots and white fuzz on damp mornings.',
        },
        prevention: {
          ne: 'स्वस्थ बीउ, उचित दूरी, हुस्सु र चिसो बढ्दा नियमित निगरानी।',
          en: 'Healthy seed, wide spacing, scout during foggy wet weather.',
        },
        naturalFirst: {
          ne: 'रोग देखिएका बोट/पात तुरुन्त हटाएर पुर्ने।',
          en: 'Remove and bury infected leaves quickly.',
        },
        allowedPesticideId: 'potato-copper',
        source: { ne: 'नमूना रोग गाइड', en: 'Sample Disease Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    fertiliser: {
      basal: {
        ne: 'रोप्नुअघि गोबरमल १००० केजी, डीएपी र पोटास प्रति रोपनी।',
        en: 'Before planting: 1000 kg compost plus DAP & Potash per ropani.',
      },
      topDress: {
        ne: 'रोपेको ३० दिनमा उकेरा दिँदा युरिया हाल्नुहोस्।',
        en: 'Side-dress Urea during earthing up around 30 days.',
      },
      organicPerRopaniKg: 1000,
      ureaPerRopaniKg: 6,
      dapPerRopaniKg: 6,
      potashPerRopaniKg: 4,
      note: { ne: 'आलुमा पोटास राम्रो हुँदा दाना ठूलो र भण्डारण टिकाउ हुन्छ।', en: 'Adequate Potash improves size and storage life.' },
      source: { ne: 'नमूना मल तालिका (प्रमाणित छैन)', en: 'Sample Fertiliser Schedule (not verified)' },
      lastChecked: '2026-12-01',
      verified: false,
    },
    allowedPesticides: [
      {
        id: 'potato-copper',
        name: { ne: 'कपर अक्सिक्लोराइड (Copper Oxychloride 50% WP)', en: 'Copper Oxychloride 50% WP' },
        activeIngredient: 'Copper Oxychloride',
        type: 'chemical_allowed',
        target: { ne: 'डढुवा रोग (बचावट)', en: 'Late blight protection' },
        dosePerLiter: '2.5 g/L',
        doseValue: 2.5,
        doseUnit: 'g',
        waitingPeriodDays: 7,
        safetyNote: { ne: 'हुस्सु/पानी पर्नुअघि होइन, घाम खुलेको दिन साँझ छर्नुहोस्।', en: 'Spray on a dry day evening, wearing mask & gloves.' },
        source: { ne: 'नमूना अधिकृत विषादी सूची', en: 'Sample Allowed List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    storageAfterHarvest: {
      ne: 'काटिएका वा कुहिएका दाना छानेर हटाउनुहोस्। हावा चल्ने अँध्यारो र चिसो ठाउँमा राख्नुहोस् ताकि हरियो नहोस्।',
      en: 'Sort out bruised tubers. Store in cool, dark, airy place so they do not turn green.',
    },
    durationDays: 100,
    timeline: [
      { dayOffset: 0, category: 'sowing', title: { ne: 'आलु रोप्ने', en: 'Plant Seed Tubers' }, detail: { ne: 'अंकुर भएको स्वस्थ बीउ ड्याङमा रोप्नुहोस्।', en: 'Plant healthy sprouted tubers in ridges.' } },
      { dayOffset: 30, category: 'fertiliser', title: { ne: 'पहिलो उकेरा र युरिया', en: 'Earthing Up & Urea' }, detail: { ne: 'फेदैमा माटो चढाएर हल्का पानी दिनुहोस्।', en: 'Hill soil around stems and water lightly.' } },
      { dayOffset: 45, category: 'pest', title: { ne: 'डढुवा जाँच (हुस्सुमा)', en: 'Blight Check' }, detail: { ne: 'पातको तल्लो भाग र दाग हेर्नुहोस्।', en: 'Inspect leaves closely in foggy weather.' } },
      { dayOffset: 88, category: 'water', title: { ne: 'सिँचाइ रोक्ने', en: 'Stop Watering' }, detail: { ne: 'बोक्रा दरो हुन पानी बन्द गर्नुहोस्।', en: 'Stop irrigation so skins firm up.' } },
      { dayOffset: 100, category: 'harvest', title: { ne: 'आलु खन्ने', en: 'Harvest Potatoes' }, detail: { ne: 'बोट सुकेपछि सावधानीपूर्वक खन्नुहोस्।', en: 'Dig carefully once vines die back.' } },
    ],
    source: { ne: 'नमूना बाली डेटा (प्रमाणित छैन)', en: 'Sample Crop Data (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'cauliflower',
    name: { ne: 'काउली', en: 'Cauliflower' },
    category: 'vegetable',
    illustrationKey: 'cauliflower',
    shortNote: {
      ne: 'नेपाली भान्सा र बजारमा धेरै माग हुने हिउँदे र बेमौसमी तरकारी।',
      en: 'High-demand winter and off-season vegetable across Nepal.',
    },
    seedRateKgPerRopani: 0.025,
    seedVarieties: [
      { ne: 'काठमाडौं लोकल', en: 'Kathmandu Local', note: { ne: 'मध्यम सिजन नमूना जात', en: 'Sample mid-season variety' } },
      { ne: 'स्नोबल-१६', en: 'Snowball-16', note: { ne: 'पछौटे हिउँदे नमूना जात', en: 'Sample late winter variety' } },
    ],
    seasonSummary: {
      ne: 'हिउँदे: भदौ–कात्तिक, बेमौसमी (पहाड): फागुन–वैशाख।',
      en: 'Winter: Aug–Oct; Hill off-season: Feb–Apr.',
    },
    soilSummary: {
      ne: 'गोबरमल र बोरोन/चून सन्तुलित दोमट माटो।',
      en: 'Compost-rich loamy soil with balanced micronutrients.',
    },
    waterStages: [
      {
        stage: 'seedling',
        stageLabel: { ne: 'बिरुवा अवस्था', en: 'Seedling' },
        frequency: { ne: 'हरेक २ दिनमा हल्का', en: 'Lightly every 2 days' },
        amountNote: { ne: 'जरा समाउन्जेल चिसो राख्नुहोस्।', en: 'Keep moist until established.' },
        soilNote: { ne: 'पानी जम्न नदिनुहोस्।', en: 'Prevent waterlogging.' },
        seasonNote: { ne: 'सार्दा साँझको समय छान्नुहोस्।', en: 'Transplant in late afternoon.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'growing',
        stageLabel: { ne: 'पात फैलिने अवस्था', en: 'Leaf Growth' },
        frequency: { ne: 'हरेक ५–७ दिनमा', en: 'Every 5–7 days' },
        amountNote: { ne: 'पर्याप्त चिस्यान हुँदा पात ठूलो हुन्छ।', en: 'Steady moisture builds strong leaves.' },
        soilNote: { ne: 'झारपात गोडेर राख्नुहोस्।', en: 'Keep beds weed-free.' },
        seasonNote: { ne: 'बर्खामा निकास खुला राख्नुहोस्।', en: 'Keep drains open in rain.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'flowering',
        stageLabel: { ne: 'फूल (कर्ड) बन्ने बेला', en: 'Curd Forming' },
        frequency: { ne: 'हरेक ४–६ दिनमा', en: 'Every 4–6 days' },
        amountNote: { ne: 'फूलमा सोझै पानी नछर्नुहोस्, पहेँलो हुन्छ।', en: 'Avoid splashing water directly on curd.' },
        soilNote: { ne: 'माटो सधैं हल्का ओसिलो राख्नुहोस्।', en: 'Maintain even moisture.' },
        seasonNote: { ne: 'घामबाट जोगाउन पातले हल्का छोप्नुहोस्।', en: 'Fold outer leaves to shade curd white.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'harvest',
        stageLabel: { ne: 'काट्ने बेला', en: 'Harvest' },
        frequency: { ne: 'हल्का कम गर्नुहोस्', en: 'Reduce slightly' },
        amountNote: { ne: 'फूल कसिलो छँदै काट्नुहोस्।', en: 'Cut while curd is tight and compact.' },
        soilNote: { ne: 'ओसिलो धेरै भए काला दाग आउन सक्छ।', en: 'Too much moisture causes brown spots.' },
        seasonNote: { ne: 'बिहान काट्दा बजारसम्म ताजा रहन्छ।', en: 'Cut in morning for fresh market quality.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    pestsAndDiseases: [
      {
        id: 'cauli-dbm',
        name: { ne: 'इँटे/पुतली लार्भा (Diamondback Moth)', en: 'Diamondback Moth' },
        kind: 'pest',
        symptoms: {
          ne: 'पातमा ससाना झ्याल जस्ता प्वाल र हरियो सानो कीरा।',
          en: 'Small window-like holes on leaves with tiny green larvae.',
        },
        prevention: {
          ne: 'जाली (insect net) वा तोरीलाई छेउमा लगाउने।',
          en: 'Use insect net or trap-crop mustard borders.',
        },
        naturalFirst: {
          ne: 'लसुन-खुर्सानी झोल वा नीमको झोल साँझको बेला छर्नुहोस्।',
          en: 'Spray garlic-chili or neem mix in the evening.',
        },
        allowedPesticideId: 'cauli-bt',
        source: { ne: 'नमूना कीरा गाइड', en: 'Sample Pest Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    fertiliser: {
      basal: {
        ne: 'गोबरमल ८०० केजी, डीएपी र पोटास प्रति रोपनी।',
        en: '800 kg compost plus DAP & Potash per ropani.',
      },
      topDress: {
        ne: '२५ र ४५ दिनमा युरिया हालेर गोडमेल गर्नुहोस्।',
        en: 'Top-dress Urea at 25 and 45 days.',
      },
      organicPerRopaniKg: 800,
      ureaPerRopaniKg: 5,
      dapPerRopaniKg: 4,
      potashPerRopaniKg: 3,
      note: { ne: 'फूल खैरो हुने समस्या भए कृषि प्राविधिकसँग बोरोन सोध्नुहोस्।', en: 'Ask a technician about boron if curd turns brown.' },
      source: { ne: 'नमूना मल तालिका (प्रमाणित छैन)', en: 'Sample Fertiliser Schedule (not verified)' },
      lastChecked: '2026-12-01',
      verified: false,
    },
    allowedPesticides: [
      {
        id: 'cauli-bt',
        name: { ne: 'ब्याक्टेरियाजन्य जैविक विषादी (Bt)', en: 'Bacillus thuringiensis (Bt)' },
        activeIngredient: 'Bacillus thuringiensis',
        type: 'biological',
        target: { ne: 'पात खाने हरियो लार्भा', en: 'Leaf-eating caterpillars' },
        dosePerLiter: '2 g/L',
        doseValue: 2,
        doseUnit: 'g',
        waitingPeriodDays: 2,
        safetyNote: { ne: 'पातको तल्लो भागमा समेत पर्ने गरी साँझ छर्नुहोस्।', en: 'Spray under leaves in evening.' },
        source: { ne: 'नमूना जैविक विषादी सूची', en: 'Sample Bio-pesticide List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    storageAfterHarvest: {
      ne: 'वरिपरिका २–३ वटा पात राखेरै काट्दा फूल सुरक्षित रहन्छ। चिसो छायाँमा १–२ दिनमै बजार पठाउनुहोस्।',
      en: 'Leave 2–3 wrapper leaves to protect curd. Keep cool and market quickly.',
    },
    durationDays: 90,
    timeline: [
      { dayOffset: 0, category: 'sowing', title: { ne: 'बिरुवा सार्ने', en: 'Transplant' }, detail: { ne: 'साँझपख तयार ड्याङमा रोप्नुहोस्।', en: 'Transplant in late afternoon.' } },
      { dayOffset: 20, category: 'pest', title: { ne: 'कीरा जाँच', en: 'Pest Check' }, detail: { ne: 'लाही र हरियो लार्भा हेर्नुहोस्।', en: 'Scout for aphids and green larvae.' } },
      { dayOffset: 25, category: 'fertiliser', title: { ne: 'पहिलो युरिया', en: 'First Urea' }, detail: { ne: 'गोडमेलसँगै आधा युरिया दिनुहोस्।', en: 'Weed and apply first Urea.' } },
      { dayOffset: 45, category: 'fertiliser', title: { ne: 'दोस्रो युरिया र उकेरा', en: 'Second Urea' }, detail: { ne: 'फूल लाग्नु अघि चिस्यान राख्नुहोस्।', en: 'Keep moist as curd initiates.' } },
      { dayOffset: 85, category: 'harvest', title: { ne: 'काउली काट्ने', en: 'Harvest Curd' }, detail: { ne: 'कसिलो सेतो फूल काट्नुहोस्।', en: 'Harvest tight white heads.' } },
    ],
    source: { ne: 'नमूना बाली डेटा (प्रमाणित छैन)', en: 'Sample Crop Data (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'chili',
    name: { ne: 'खुर्सानी', en: 'Chili' },
    category: 'vegetable',
    illustrationKey: 'chili',
    shortNote: {
      ne: 'अकबरेदेखि लामो हरियो खुर्सानीसम्म राम्रो आम्दानी दिने बाली।',
      en: 'Profitable spice crop ranging from Akabare to green chilies.',
    },
    seedRateKgPerRopani: 0.02,
    seedVarieties: [
      { ne: 'अकबरे (डल्ले)', en: 'Akabare (Dalle)', note: { ne: 'पूर्वी पहाड र मध्य पहाड नमूना', en: 'Sample hill specialty' } },
      { ne: 'पुसा ज्वाला', en: 'Pusa Jwala', note: { ne: 'लामो हरियो नमूना जात', en: 'Sample long green variety' } },
    ],
    seasonSummary: {
      ne: 'पहाड: फागुन–वैशाख, तराई: असोज–कात्तिक वा फागुन।',
      en: 'Hills: Feb–Apr; Terai: Sep–Oct or Feb.',
    },
    soilSummary: {
      ne: 'पानी नजम्ने दोमट र प्रशस्त प्राङ्गारिक मल भएको माटो।',
      en: 'Well-drained loamy soil rich in organic matter.',
    },
    waterStages: [
      {
        stage: 'seedling',
        stageLabel: { ne: 'बिरुवा अवस्था', en: 'Seedling' },
        frequency: { ne: 'हरेक २ दिनमा हल्का', en: 'Lightly every 2 days' },
        amountNote: { ne: 'फेदैमा चिस्यान राख्नुहोस्।', en: 'Keep roots lightly damp.' },
        soilNote: { ne: 'पानी जमे जरा कुहिन्छ।', en: 'Avoid standing water.' },
        seasonNote: { ne: 'छायाँदार समयमा सिँचाइ।', en: 'Water during cooler hours.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'growing',
        stageLabel: { ne: 'बढ्ने अवस्था', en: 'Growing' },
        frequency: { ne: 'हरेक ४–६ दिनमा', en: 'Every 4–6 days' },
        amountNote: { ne: 'सुख्खामा छापो हाल्नुहोस्।', en: 'Mulch during dry heat.' },
        soilNote: { ne: 'हल्का गोडमेल गर्नुहोस्।', en: 'Lightly weed around base.' },
        seasonNote: { ne: 'वर्षातमा कुलो सफा राख्नुहोस्।', en: 'Clear drains during monsoon.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'flowering',
        stageLabel: { ne: 'फूल फुल्ने बेला', en: 'Flowering' },
        frequency: { ne: 'हरेक ३–५ दिनमा', en: 'Every 3–5 days' },
        amountNote: { ne: 'पानी कम वा धेरै भए फूल झर्छ।', en: 'Water stress drops flowers.' },
        soilNote: { ne: 'नियमित चिस्यान राख्नुहोस्।', en: 'Steady moisture is best.' },
        seasonNote: { ne: 'दिउँसो तातो पानी नछर्नुहोस्।', en: 'Avoid midday watering.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
      {
        stage: 'harvest',
        stageLabel: { ne: 'टिप्ने बेला', en: 'Harvest' },
        frequency: { ne: 'हरेक ५–७ दिनमा', en: 'Every 5–7 days' },
        amountNote: { ne: 'टिप्नु अघि धेरै पानी नदिनुहोस्।', en: 'Do not overwater before picking.' },
        soilNote: { ne: 'ओभानो राख्दा ढुसी कम लाग्छ।', en: 'Less wetness prevents rot.' },
        seasonNote: { ne: 'नियमित टिप्दा नयाँ फूल आइरहन्छ।', en: 'Frequent picking encourages more fruit.' },
        source: { ne: 'नमूना सिँचाइ तालिका', en: 'Sample Irrigation Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    pestsAndDiseases: [
      {
        id: 'chili-curl',
        name: { ne: 'पात दोब्रिने रोग (Leaf Curl)', en: 'Leaf Curl Virus' },
        kind: 'disease',
        symptoms: {
          ne: 'पात सानो भई माथि वा तल दोब्रिने र बोट पुड्को हुने।',
          en: 'Leaves curl upward/downward and stay stunted.',
        },
        prevention: {
          ne: 'सेतो झिँगा र थ्रिप्स रोक्न पहेँलो टाँसिने पासो राख्नुहोस्।',
          en: 'Use yellow sticky traps to control whiteflies/thrips.',
        },
        naturalFirst: {
          ne: 'नीमको झोल नियमित छर्नुहोस्। धेरै संक्रमित बोट उखेलेर पुर्नुहोस्।',
          en: 'Spray neem regularly. Uproot and bury heavily curled plants.',
        },
        allowedPesticideId: 'chili-neem',
        source: { ne: 'नमूना रोग गाइड', en: 'Sample Disease Guide' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    fertiliser: {
      basal: {
        ne: 'गोबरमल ८०० केजी, डीएपी र पोटास प्रति रोपनी।',
        en: '800 kg compost plus DAP & Potash per ropani.',
      },
      topDress: {
        ne: '३० र ६० दिनमा झोलमल वा युरिया सानो मात्रामा।',
        en: 'Small Urea or Jholmal boost at 30 and 60 days.',
      },
      organicPerRopaniKg: 800,
      ureaPerRopaniKg: 4,
      dapPerRopaniKg: 4,
      potashPerRopaniKg: 3,
      note: { ne: 'अकबरे खुर्सानीका लागि गोबरमल र झोलमल धेरै राम्रो मानिन्छ।', en: 'Compost and Jholmal work especially well for Akabare.' },
      source: { ne: 'नमूना मल तालिका (प्रमाणित छैन)', en: 'Sample Fertiliser Schedule (not verified)' },
      lastChecked: '2026-12-01',
      verified: false,
    },
    allowedPesticides: [
      {
        id: 'chili-neem',
        name: { ne: 'नीमजन्य विषादी (Azadirachtin 0.15% EC)', en: 'Neem Oil (Azadirachtin 0.15% EC)' },
        activeIngredient: 'Azadirachtin',
        type: 'biological',
        target: { ne: 'लाही, थ्रिप्स र सेतो झिँगा', en: 'Aphids, thrips & whitefly' },
        dosePerLiter: '3 ml/L',
        doseValue: 3,
        doseUnit: 'ml',
        waitingPeriodDays: 3,
        safetyNote: { ne: 'पातको तल्लो भाग भिज्ने गरी साँझ छर्नुहोस्।', en: 'Spray underside of leaves in evening.' },
        source: { ne: 'नमूना जैविक विषादी सूची', en: 'Sample Bio-pesticide List' },
        lastChecked: '2026-12-01',
        verified: false,
      },
    ],
    storageAfterHarvest: {
      ne: 'हरियो खुर्सानी हावा खेल्ने जालीको झोलामा चिसो ठाउँमा राख्नुहोस्। सुकाएर राख्दा घाममा ओभानो पारेर हावा नपस्ने भाँडामा राख्नुहोस्।',
      en: 'Store fresh in mesh bags in shade; dry red chilies thoroughly in airtight jars.',
    },
    durationDays: 105,
    timeline: [
      { dayOffset: 0, category: 'sowing', title: { ne: 'बिरुवा सार्ने', en: 'Transplant' }, detail: { ne: 'पानी नजम्ने ड्याङमा रोप्नुहोस्।', en: 'Plant in drained beds.' } },
      { dayOffset: 15, category: 'pest', title: { ne: 'पहेँलो पासो राख्ने', en: 'Place Sticky Traps' }, detail: { ne: 'सेतो झिँगा र थ्रिप्स निगरानी गर्नुहोस्।', en: 'Monitor whiteflies and thrips early.' } },
      { dayOffset: 30, category: 'fertiliser', title: { ne: 'झोलमल / युरिया', en: 'Nutrient Boost' }, detail: { ne: 'हल्का गोडमेल गरी मल दिनुहोस्।', en: 'Weed lightly and feed plants.' } },
      { dayOffset: 60, category: 'water', title: { ne: 'फूल संरक्षण', en: 'Flower Care' }, detail: { ne: 'नियमित चिस्यान कायम राख्नुहोस्।', en: 'Maintain even moisture.' } },
      { dayOffset: 90, category: 'harvest', title: { ne: 'पहिलो टिपाइ', en: 'First Picking' }, detail: { ne: 'डाँठसहित सावधानीले टिप्नुहोस्।', en: 'Pick gently with stems intact.' } },
    ],
    source: { ne: 'नमूना बाली डेटा (प्रमाणित छैन)', en: 'Sample Crop Data (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
];

/**
 * घरेलु जैविक विषादी र झोलमल बनाउने विधिहरू (Natural Pesticide Recipes)
 */
export const NATURAL_RECIPES: NaturalRecipe[] = [
  {
    id: 'jholmal-3',
    title: { ne: 'झोलमल-३ (जैविक विषादी)', en: 'Jholmal-3 (Natural Pesticide)' },
    subtitle: {
      ne: 'गाईवस्तुको गहुँत, गोबर र तितो-पिरो वनस्पतिबाट बन्ने परम्परागत झोल।',
      en: 'Traditional mix using cattle urine, manure, and bitter/pungent plants.',
    },
    imageUrl: '/src/assets/images/recipe_jholmal_1798012903821.jpg',
    illustrationKey: 'jholmal',
    fermentDays: 14,
    dilution: { ne: '१ भाग झोलमल + ५ भाग पानी (बिरुवा हेरेर ८–१० भाग)', en: '1 part Jholmal + 5 parts water (up to 8–10 for tender leaves)' },
    targets: { ne: 'लाही, कमिला, साना लार्भा र पात खाने कीरा (बचावट)', en: 'Aphids, ants, young larvae, preventive care' },
    materials: [
      { item: { ne: 'गाई/भैंसीको ताजा गहुँत', en: 'Fresh cattle urine' }, amount: { ne: '५ लिटर', en: '5 liters' } },
      { item: { ne: 'ताजा गोबर (वा सफा पानी)', en: 'Fresh manure (optional base)' }, amount: { ne: '१ केजी', en: '1 kg' } },
      { item: { ne: 'नीम, तितेपाती, बकाइनो, असुरोको पात', en: 'Neem, mugwort, Chinaberry, Asuro leaves' }, amount: { ne: '२ केजी (काटेको)', en: '2 kg (chopped)' } },
      { item: { ne: 'लसुन र पिरो खुर्सानी (पिसेको)', en: 'Garlic and hot chili (crushed)' }, amount: { ne: '१०० ग्राम / ५० ग्राम', en: '100 g / 50 g' } },
      { item: { ne: 'सफा पानी', en: 'Clean water' }, amount: { ne: '५ लिटर', en: '5 liters' } },
    ],
    steps: [
      { ne: 'प्लास्टिकको ड्रम वा माटोको भाँडो सफा गरी छायाँदार ठाउँमा राख्नुहोस्।', en: 'Place a clean plastic drum or clay pot in the shade.' },
      { ne: 'सबै हरिया पात साना टुक्रा पारेर थिच्नुहोस् र लसुन-खुर्सानी पिसेर राख्नुहोस्।', en: 'Chop all leaves finely and add crushed garlic and chili.' },
      { ne: 'गहुँत र पानी हालेर काठको लट्ठीले राम्रोसँग चलाउनुहोस्।', en: 'Pour in urine and water, stir well with a wooden stick.' },
      { ne: 'भाँडोको बिर्को हल्का छोप्नुहोस् (ग्याँस निस्कने सानो ठाउँ राख्नुहोस्)।', en: 'Cover loosely so gas can escape safely.' },
      { ne: 'दिनको एकपटक बिहान वा साँझ लट्ठीले चलाउनुहोस् र १४ दिन सड्न (ferment) दिनुहोस्।', en: 'Stir once daily for 14 days to ferment properly.' },
      { ne: '१४ दिनपछि सफा कपडाले छानेर मात्र स्प्रेयरमा हाल्नुहोस्।', en: 'Strain cleanly through cloth before filling the sprayer.' },
    ],
    howToApply: {
      ne: 'घाम ढलेपछि साँझको समयमा पातको तल-माथि भिज्ने गरी छर्नुहोस्। सुरुमा एउटा बोटमा जाँचेर मात्र पूरै खेतमा छर्नुहोस्।',
      en: 'Spray in late afternoon covering both leaf sides. Test on one plant first before whole field.',
    },
    hygieneSafety: {
      ne: 'बनाउँदा र छर्दा पञ्जा, मास्क र जुत्ता लगाउनुहोस्। आँखामा नपरोस् भन्न ध्यान दिनुहोस्। काम सकेपछि साबुनपानीले हात धुनुहोस्। बच्चाको पहुँचबाट टाढा राख्नुहोस्।',
      en: 'Wear gloves, mask, and boots. Protect eyes. Wash hands well with soap afterwards and keep away from children.',
    },
    source: { ne: 'नमूना घरेलु विषादी विधि (प्रमाणित छैन)', en: 'Sample Homemade Recipe (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'neem-spray',
    title: { ne: 'नीमको पातको झोल', en: 'Neem Leaf Spray' },
    subtitle: {
      ne: 'तितो नीम पातबाट बन्ने सरल, सुरक्षित र सस्तो कीरा भगाउने घोल।',
      en: 'Simple, low-cost repellent spray made from fresh neem leaves.',
    },
    illustrationKey: 'neem',
    fermentDays: 2,
    dilution: { ne: '१ लिटर छानिएको झोल + ५ लिटर पानी (थोरै साबुन पानी मिसाउन सकिन्छ)', en: '1 L strained extract + 5 L water' },
    targets: { ne: 'लाही, झुसिल्कीरा, पात खाने कीरा', en: 'Aphids, caterpillars, leaf feeders' },
    materials: [
      { item: { ne: 'हरियो नीमको पात', en: 'Fresh neem leaves' }, amount: { ne: '१ केजी', en: '1 kg' } },
      { item: { ne: 'सफा पानी', en: 'Clean water' }, amount: { ne: '५ लिटर', en: '5 liters' } },
      { item: { ne: 'हल्का कपडा धुने झोल साबुन', en: 'Mild liquid soap (sticker)' }, amount: { ne: '१ सानो चम्चा', en: '1 small spoon' } },
    ],
    steps: [
      { ne: 'नीमको हरियो पात सफा पानीले धोएर पिस्नुहोस् वा मसिनो कुट्नुहोस्।', en: 'Wash and crush fresh neem leaves finely.' },
      { ne: '५ लिटर पानीमा भिजाएर छायाँमा २४–४८ घण्टा (२ दिन) राख्नुहोस्।', en: 'Soak in 5 L water in the shade for 2 days.' },
      { ne: 'मसिनो सुती कपडाले छान्नुहोस् ताकि स्प्रे नोजल नथुनियोस्।', en: 'Strain cleanly through cotton cloth so nozzle does not clog.' },
      { ne: 'पातमा टाँसिन १ चम्चा हल्का साबुन पानी घोल्नुहोस्।', en: 'Stir in 1 spoon mild soap so spray sticks to leaves.' },
    ],
    howToApply: {
      ne: 'बनाएको दिनमै साँझपख छर्नुहोस्। लामो समय राखे असर घट्छ।',
      en: 'Apply the same evening. Fresh extract works best.',
    },
    hygieneSafety: {
      ne: 'नुहाउने/पिउने भाँडा प्रयोग नगर्नुहोस्। काम सकेपछि साबुनले हात धुनुहोस्।',
      en: 'Do not use cooking utensils. Wash hands with soap after use.',
    },
    source: { ne: 'नमूना घरेलु विषादी विधि (प्रमाणित छैन)', en: 'Sample Homemade Recipe (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'garlic-chili',
    title: { ne: 'लसुन–खुर्सानी झोल', en: 'Garlic–Chili Spray' },
    subtitle: {
      ne: 'तीखो गन्धले रस चुस्ने साना कीरा टाढा राख्ने घरेलु उपाय।',
      en: 'Strong-smelling repellent for small sucking pests.',
    },
    illustrationKey: 'garlic_chili',
    fermentDays: 1,
    dilution: { ne: '१ भाग छानिएको झोल + १० भाग सफा पानी', en: '1 part strained extract + 10 parts water' },
    targets: { ne: 'लाही, थ्रिप्स, सानो झुसिल्कीरा', en: 'Aphids, thrips, small caterpillars' },
    materials: [
      { item: { ne: 'लसुन कोसा (छोडाएको)', en: 'Peeled garlic cloves' }, amount: { ne: '१०० ग्राम', en: '100 g' } },
      { item: { ne: 'पिरो रातो/हरियो खुर्सानी', en: 'Hot chilies' }, amount: { ne: '५० ग्राम', en: '50 g' } },
      { item: { ne: 'पानी', en: 'Water' }, amount: { ne: '१ लिटर', en: '1 liter' } },
    ],
    steps: [
      { ne: 'पञ्जा लगाएर लसुन र खुर्सानी मसिनो पिस्नुहोस्।', en: 'Wear gloves and crush garlic and chili finely.' },
      { ne: '१ लिटर पानीमा घोलेर २४ घण्टा (१ दिन) ढाकेर राख्नुहोस्।', en: 'Mix in 1 L water and let sit covered for 1 day.' },
      { ne: 'कपडाले छान्नुहोस् र १० लिटर पानीमा मिसाएर मात्र छर्नुहोस्।', en: 'Strain cleanly and dilute with 10 parts water.' },
    ],
    howToApply: {
      ne: 'घाममा नछर्नुहोस्, पात डढ्न सक्छ। पहिले १ पातमा जाँच गरी साँझपख छर्नुहोस्।',
      en: 'Never spray in hot sun or leaves may burn. Test one leaf first and spray in evening.',
    },
    hygieneSafety: {
      ne: 'पिरो खुर्सानी आँखा र अनुहारमा लागे धेरै पोल्छ! चस्मा र पञ्जा अनिवार्य लगाउनुहोस्।',
      en: 'Chili stings eyes and skin badly! Always wear gloves and eye protection.',
    },
    source: { ne: 'नमूना घरेलु विषादी विधि (प्रमाणित छैन)', en: 'Sample Homemade Recipe (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'ash-urine',
    title: { ne: 'गोमूत्र र खरानीको घोल', en: 'Cattle Urine & Wood-Ash Mix' },
    subtitle: {
      ne: 'मलको काम पनि गर्ने र पातमा हल्का कीरा रोक्ने परम्परागत तरिका।',
      en: 'Traditional blend that feeds soil and deters leaf pests.',
    },
    illustrationKey: 'ash_urine',
    fermentDays: 7,
    dilution: { ne: '१ भाग गहुँत मिश्रण + ६ भाग पानी', en: '1 part fermented mix + 6 parts water' },
    targets: { ne: 'कमिला, पात चुस्ने साना कीरा, बिरुवा बलियो बनाउन', en: 'Ants, mild sucking pests, leaf boost' },
    materials: [
      { item: { ne: 'गाईको गहुँत', en: 'Cattle urine' }, amount: { ne: '२ लिटर', en: '2 liters' } },
      { item: { ne: 'चुल्होको चिसो खरानी (छानिएको)', en: 'Sieved cold wood ash' }, amount: { ne: '२५० ग्राम', en: '250 g' } },
      { item: { ne: 'पानी', en: 'Water' }, amount: { ne: '४ लिटर', en: '4 liters' } },
    ],
    steps: [
      { ne: 'गहुँत, खरानी र पानी सफा भाँडोमा मिसाउनुहोस्।', en: 'Mix urine, wood ash, and water in a clean vessel.' },
      { ne: 'छायाँमा ७ दिनसम्म हल्का ढाकेर राख्नुहोस्, दिनको एकचोटि चलाउनुहोस्।', en: 'Keep covered in shade for 7 days, stirring daily.' },
      { ne: 'छानेर १:६ को अनुपातमा पानी मिसाएर प्रयोग गर्नुहोस्।', en: 'Strain cleanly and dilute 1:6 with water.' },
    ],
    howToApply: {
      ne: 'बोटको फेद र पातमा साँझको बेला हल्का छर्नुहोस्।',
      en: 'Lightly apply around base and leaves in the evening.',
    },
    hygieneSafety: {
      ne: 'ताजा कडा गहुँत सोझै नछर्नुहोस्, बोट डढ्न सक्छ। प्रयोगपछि हात साबुनपानीले धुनुहोस्।',
      en: 'Do not apply raw undiluted urine. Wash hands cleanly afterwards.',
    },
    source: { ne: 'नमूना घरेलु विषादी विधि (प्रमाणित छैन)', en: 'Sample Homemade Recipe (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
];

/**
 * सरकारी अनुदान, बाली बिमा, माटो परीक्षण र तालिम (Schemes)
 */
export const SCHEMES: SchemeItem[] = [
  {
    id: 'scheme-insurance',
    category: 'insurance',
    title: { ne: 'बाली तथा पशुपन्छी बिमा कार्यक्रम', en: 'Crop & Livestock Insurance' },
    summary: {
      ne: 'असिना, बाढी, रोग-कीरा वा खडेरीले बाली बिग्रेमा क्षतिपूर्ति पाउने सरकारी बिमा सुविधा। प्रिमियममा सरकारी अनुदान उपलब्ध हुन सक्छ।',
      en: 'Protection against hail, flood, disease, or drought losses. Government premium subsidies may apply.',
    },
    whoCanApply: { ne: 'व्यावसायिक वा साना किसान, कृषि समूह र सहकारी।', en: 'Small or commercial farmers, groups, and cooperatives.' },
    howToApply: [
      { ne: 'नजिकको बिमा कम्पनी, कृषि सहकारी वा कृषि ज्ञान केन्द्रमा सम्पर्क गर्नुहोस्।', en: 'Contact a local insurer, cooperative, or Agriculture Knowledge Center.' },
      { ne: 'बाली लगाएको विवरण र जग्गा नाप दिनुहोस्।', en: 'Share crop details and land size.' },
      { ne: 'बिमा प्राविधिकले खेत जाँचेर प्रिमियमको रसिद र बिमालेख दिन्छन्।', en: 'Technician verifies the plot and issues your policy.' },
    ],
    documents: [
      { ne: 'नागरिकताको फोटोकपी', en: 'Copy of Citizenship card' },
      { ne: 'जग्गाधनी प्रमाणपुर्जा वा भाडाको कागज', en: 'Land ownership certificate (Lalpurja) or lease' },
      { ne: 'पासपोर्ट साइज फोटो र बैंक खाता नम्बर', en: 'Passport photo and bank account number' },
    ],
    office: { ne: 'नजिकको पालिका कृषि शाखा वा कृषि ज्ञान केन्द्र', en: 'Local Municipality Agriculture Unit / Krishi Gyan Kendra' },
    source: { ne: 'नमूना योजना विवरण (प्रमाणित छैन — प्रिमियम दर पालिकामा सोध्नुहोस्)', en: 'Sample scheme info (not verified — confirm rates locally)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'scheme-subsidy',
    category: 'subsidy',
    title: { ne: 'कृषि यान्त्रिकरण, बीउ र टनेल अनुदान', en: 'Seed, Tunnel & Tool Subsidies' },
    summary: {
      ne: 'प्लास्टिक टनेल, थोपा सिँचाइ, हाते ट्याक्टर र उन्नत बीउमा स्थानीय पालिका वा प्रदेश सरकारबाट अनुदान खुल्ने गर्दछ।',
      en: 'Periodic grants for poly-tunnels, drip irrigation, hand tractors, and improved seeds.',
    },
    whoCanApply: { ne: 'दर्ता भएका किसान, कृषि फर्म, समूह वा सहकारी।', en: 'Registered farmers, agri-firms, groups, or cooperatives.' },
    howToApply: [
      { ne: 'पालिकाको सूचना पाटी वा कृषि शाखामा खुलेको सूचना हेर्नुहोस्।', en: 'Check notices at your Municipality Agriculture Office.' },
      { ne: 'तोकिएको ढाँचामा निवेदन र योजना पेश गर्नुहोस्।', en: 'Submit application form and brief farming plan.' },
      { ne: 'छनोट भएपछि सम्झौता गरी काम सुरु गर्नुहोस्।', en: 'Sign agreement after selection and proceed.' },
    ],
    documents: [
      { ne: 'नागरिकता र वडाको सिफारिस', en: 'Citizenship & Ward recommendation' },
      { ne: 'फर्म वा समूह दर्ता प्रमाणपत्र (लागू भएमा)', en: 'Farm/group registration (if applicable)' },
      { ne: 'कर चुक्ता वा नविकरण कागज', en: 'Tax clearance / renewal copy' },
    ],
    office: { ne: 'गाउँपालिका/नगरपालिका कृषि शाखा', en: 'Local Rural/Urban Municipality Agri Unit' },
    source: { ne: 'नमूना योजना विवरण (प्रमाणित छैन)', en: 'Sample scheme info (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'scheme-soil',
    category: 'soil',
    title: { ne: 'निःशुल्क वा सस्तो माटो परीक्षण शिविर', en: 'Soil Testing Service' },
    summary: {
      ne: 'खेतको माटोमा नाइट्रोजन, फस्फोरस, पोटास र अम्लीयपन (pH) जाँचेर कति मल र चून चाहिन्छ थाहा पाउनुहोस्।',
      en: 'Test your soil pH and nutrients to know exact compost, lime, and fertiliser needs.',
    },
    whoCanApply: { ne: 'सबै नेपाली किसान।', en: 'All Nepali farmers.' },
    howToApply: [
      { ne: 'खेतका ५–६ ठाउँबाट ६ इन्च गहिराइको माटो झिक्नुहोस्।', en: 'Collect soil samples from 5–6 spots about 6 inches deep.' },
      { ne: 'सबै मिसाएर करिब आधा केजी माटो सफा प्लास्टिक थैलामा हाल्नुहोस्।', en: 'Mix well and bag ~500 g in clean plastic.' },
      { ne: 'नाम, ठेगाना र लगाउने बाली लेखेर माटो परीक्षण प्रयोगशाला वा कृषि शाखामा बुझाउनुहोस्।', en: 'Label name, place, and crop; submit to lab or agri office.' },
    ],
    documents: [
      { ne: 'साधारण आवेदन र जग्गाको विवरण', en: 'Simple form with plot details' },
    ],
    office: { ne: 'माटो तथा मल परीक्षण प्रयोगशाला / कृषि ज्ञान केन्द्र', en: 'Soil Testing Lab / Krishi Gyan Kendra' },
    source: { ne: 'नमूना सेवा विवरण (प्रमाणित छैन)', en: 'Sample service info (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'scheme-training',
    category: 'training',
    title: { ne: 'किसान पाठशाला र जैविक खेती तालिम', en: 'Farmer Field School & Training' },
    summary: {
      ne: 'एकीकृत शत्रुजीव व्यवस्थापन (IPM), झोलमल बनाउने विधि र बेमौसमी तरकारी खेतीको व्यावहारिक तालिम।',
      en: 'Hands-on training on IPM, homemade Jholmal pesticides, and off-season vegetables.',
    },
    whoCanApply: { ne: 'इच्छुक किसान, युवा र महिला कृषक समूह।', en: 'Interested farmers, youth, and women farmer groups.' },
    howToApply: [
      { ne: 'वडा कार्यालय वा कृषि प्राविधिक (JTA) सँग नाम दर्ता गर्नुहोस्।', en: 'Register your name with your Ward office or JTA technician.' },
    ],
    documents: [
      { ne: 'सामान्यतः नागरिकता र सम्पर्क नम्बर मात्र', en: 'Usually just citizenship copy and phone number' },
    ],
    office: { ne: 'कृषि ज्ञान केन्द्र वा पालिका कृषि शाखा', en: 'Krishi Gyan Kendra / Municipality Agri Branch' },
    source: { ne: 'नमूना तालिम विवरण (प्रमाणित छैन)', en: 'Sample training info (not verified)' },
    lastChecked: '2026-12-01',
    verified: false,
  },
];

/**
 * कृषि सहायता र मार्गदर्शन (Help Guidance — कुनै फोन नम्बर नराखिएको)
 */
export const HELP_GUIDANCE: HelpGuideItem[] = [
  {
    id: 'hg-where',
    title: { ne: '१. कहाँबाट सल्लाह लिने?', en: '1. Where to Get Local Help' },
    points: [
      { ne: 'आफ्नो वडाको कृषि प्राविधिक (JTA) सँग प्रत्यक्ष देखाउनुहोस्।', en: 'Show the plant directly to your Ward agriculture technician (JTA).' },
      { ne: 'पालिकाको कृषि शाखा वा जिल्लाको कृषि ज्ञान केन्द्र जानुहोस्।', en: 'Visit your local Municipality Agriculture Unit or Krishi Gyan Kendra.' },
      { ne: 'विषादी किन्नु परेमा इजाजतपत्र (लाइसेन्स) प्राप्त एग्रोभेटमा मात्र जानुहोस्।', en: 'Buy inputs only from a licensed agrovet shop.' },
    ],
    source: { ne: 'सामान्य कृषि मार्गदर्शन', en: 'General farming guidance' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'hg-bring',
    title: { ne: '२. प्राविधिकलाई के लिएर जाने / देखाउने?', en: '2. What to Bring or Show' },
    points: [
      { ne: 'समस्या देखिएको पात, डाँठ वा फल सफा थैलामा राख्नुहोस् वा उज्यालोमा खिचेको फोटो देखाउनुहोस्।', en: 'Bring an affected leaf/stem/fruit in a clean bag or show a sharp daylight photo.' },
      { ne: 'बालीको नाम, कहिले रोपेको र समस्या कहिलेदेखि देखिएको हो टिपेर लैजानुहोस्।', en: 'Note the crop name, planting date, and when symptoms started.' },
      { ne: 'पहिले कुनै विषादी छरेको भए त्यसको बट्टा वा लेबल साथमा लैजानुहोस्।', en: 'If you sprayed anything earlier, carry the bottle or label.' },
    ],
    source: { ne: 'सामान्य कृषि मार्गदर्शन', en: 'General farming guidance' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'hg-ask',
    title: { ne: '३. विषादी किन्नुअघि के सोध्ने?', en: '3. What to Ask Before Buying' },
    points: [
      { ne: 'यो रोग हो, कीरा हो कि मलको कमी हो भनेर पक्का सोध्नुहोस्।', en: 'Ask clearly whether it is disease, pest, or nutrient deficiency.' },
      { ne: 'पहिले घरेलु वा जैविक उपाय छ कि छैन सोध्नुहोस्।', en: 'Ask if a homemade or biological option works first.' },
      { ne: 'सही मात्रा (प्रति लिटर पानी), छर्ने बेला र टिप्नुअघि पर्खने दिन सोध्नुहोस्।', en: 'Confirm exact dose per liter, best time to spray, and waiting days before harvest.' },
      { ne: 'लेबलमा नेपालमा प्रतिबन्धित नभएको पक्का गर्नुहोस्।', en: 'Make sure the chemical is not banned in Nepal.' },
    ],
    source: { ne: 'सामान्य सुरक्षित खेती सल्लाह', en: 'General safe farming guidance' },
    lastChecked: '2026-12-01',
    verified: false,
  },
  {
    id: 'hg-emergency',
    title: { ne: '४. विषादीको विष लागेमा के गर्ने?', en: '4. If Pesticide Poisoning Happens' },
    points: [
      { ne: 'तुरुन्तै नजिकको अस्पताल वा स्वास्थ्य चौकी जानुहोस् — घरमै नपर्खनुहोस्।', en: 'Go immediately to the nearest hospital or health post — do not wait at home.' },
      { ne: 'प्रयोग गरेको विषादीको बट्टा वा लेबल डाक्टरलाई देखाउन साथमा लैजानुहोस्।', en: 'Carry the pesticide bottle or label to show the doctor.' },
      { ne: 'छाला वा आँखामा लागेमा १५ मिनेट सफा बग्ने पानीले धुनुहोस्।', en: 'If splashed on skin or eyes, wash with clean running water for 15 minutes.' },
      { ne: 'डाक्टरले नभनी बान्ता गराउने वा अरू कुरा खुवाउने नगर्नुहोस्।', en: 'Do not force vomiting or give home remedies unless told by a doctor.' },
    ],
    source: { ne: 'विषादी सुरक्षा मार्गदर्शन', en: 'Pesticide safety guidance' },
    lastChecked: '2026-12-01',
    verified: false,
  },
];

/**
 * जिल्ला रोग सूचना पाटी (District Alert Board — नमुना / DEMO DATA)
 * किसानको नाम, फोन वा घर ठेगाना कहिल्यै राखिँदैन।
 */
export const DISTRICT_ALERTS: DistrictAlertItem[] = [
  {
    id: 'al-kavre-blight',
    districtId: 'kavre',
    plantId: 'potato',
    problemName: { ne: 'पछौटे डढुवा (Late Blight)', en: 'Late Blight' },
    severity: 'moderate',
    reportedCount: 6,
    date: '2026-12-21',
    adviceShort: {
      ne: 'बिहान हुस्सुमा पातको तल्लो भाग हेर्नुहोस् र रोग लागेका पात हटाउनुहोस्।',
      en: 'Check undersides of leaves during morning fog and remove infected foliage.',
    },
    isDemo: true,
    source: { ne: 'नमुना सूचना पाटी (प्रमाणित छैन)', en: 'Sample alert board (not verified)' },
    lastChecked: '2026-12-21',
    verified: false,
  },
  {
    id: 'al-chitwan-borer',
    districtId: 'chitwan',
    plantId: 'tomato',
    problemName: { ne: 'फलको गवारो कीरा', en: 'Fruit Borer' },
    severity: 'moderate',
    reportedCount: 4,
    date: '2026-12-20',
    adviceShort: {
      ne: 'प्वाल परेका फल हटाउनुहोस् र पहिले नीमको झोल साँझपख छर्नुहोस्।',
      en: 'Remove bored fruits and try evening neem spray first.',
    },
    isDemo: true,
    source: { ne: 'नमुना सूचना पाटी (प्रमाणित छैन)', en: 'Sample alert board (not verified)' },
    lastChecked: '2026-12-20',
    verified: false,
  },
  {
    id: 'al-kaski-curl',
    districtId: 'kaski',
    plantId: 'chili',
    problemName: { ne: 'पात दोब्रिने रोग (Leaf Curl)', en: 'Leaf Curl' },
    severity: 'mild',
    reportedCount: 3,
    date: '2026-12-19',
    adviceShort: {
      ne: 'सेतो झिँगा रोक्न पहेँलो पासो राख्नुहोस्।',
      en: 'Use yellow sticky traps to reduce whiteflies.',
    },
    isDemo: true,
    source: { ne: 'नमुना सूचना पाटी (प्रमाणित छैन)', en: 'Sample alert board (not verified)' },
    lastChecked: '2026-12-19',
    verified: false,
  },
  {
    id: 'al-morang-blast',
    districtId: 'morang',
    plantId: 'rice',
    problemName: { ne: 'मरुवा रोग (Blast)', en: 'Rice Blast' },
    severity: 'severe',
    reportedCount: 5,
    date: '2026-12-18',
    adviceShort: {
      ne: 'एकैचोटि धेरै युरिया नहाल्नुहोस् र नजिकको कृषि प्राविधिकलाई देखाउनुहोस्।',
      en: 'Avoid excess Urea at once and consult a local technician.',
    },
    isDemo: true,
    source: { ne: 'नमुना सूचना पाटी (प्रमाणित छैन)', en: 'Sample alert board (not verified)' },
    lastChecked: '2026-12-18',
    verified: false,
  },
];

// ============================================================================
// OPTIONAL REFERENCE MARKET PRICES (for किसान बजार listing comparison)
// Kept empty by default so no unverified or stale prices are ever shown.
// To display a reference price beside farmer listings, add verified entries:
// {
//   cropId: 'tomato',           // must match a PlantGuide.id
//   min: 50,
//   max: 70,
//   avg: 60,
//   unit: { ne: 'केजी', en: 'kg' },
//   date: 'YYYY-MM-DD',
//   source: { ne: 'स्रोतको नाम', en: 'Source name' },
//   verified: true,
// }
// ============================================================================
export interface ReferenceMarketPrice {
  cropId: string;
  min: number;
  max: number;
  avg: number;
  unit: BiText;
  date: string;
  source: BiText;
  verified: boolean;
}

export const REFERENCE_MARKET_PRICES: ReferenceMarketPrice[] = [];

