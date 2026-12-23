export type PageId =
  | 'home'
  | 'diagnose'
  | 'plants'
  | 'recipes'
  | 'farm'
  | 'alerts'
  | 'calculators'
  | 'weather'
  | 'schemes'
  | 'chat'
  | 'bazar'
  | 'admin'
  | 'help'
  | 'safety'
  | 'history'
  | 'about';

export type PipelineStepId = 'diagnose' | 'check' | 'simplify';
export type PipelineStepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface PipelineProgressState {
  diagnose: PipelineStepStatus;
  check: PipelineStepStatus;
  simplify: PipelineStepStatus;
  failedStep?: PipelineStepId;
  errorMessage?: string;
}

export interface LikelyProblem {
  problemName: string;
  reasons: string[];
}

export interface CheckupAnswers {
  part: 'leaf' | 'stem' | 'fruit' | 'root' | 'flower' | '';
  sinceWhen: '1_2_days' | '3_7_days' | 'over_week' | 'unsure' | '';
  spread: 'few_plants' | 'small_patch' | 'half_field' | 'most_field' | '';
  rain: 'recent' | 'few_days_ago' | 'dry' | 'fog_dew' | '';
  sprayed: 'none' | 'homemade' | 'chemical' | 'unsure' | '';
}

export interface FollowUpResult {
  checkedAt: string;
  newPhotoDataUrl: string;
  status: 'better' | 'same' | 'worse' | 'unclear';
  whatHappened: string;
  whatToDo: string;
  whatNotToDo: string;
  seeTechnician: boolean;
}

export interface DiagnosisResult {
  id: string;
  timestamp: string;
  dateLabel: string;
  photoDataUrl?: string;
  checkupAnswers?: CheckupAnswers;
  cropName: string;
  cropId?: string;
  problemName: string;
  confidence: 'high' | 'medium' | 'low';
  severity: 'mild' | 'moderate' | 'severe' | 'unknown';
  unsure: boolean; // true -> show "पक्का भएन", NO chemical recommendation
  checkerAgreed: boolean; // whether Step 1 (जाँच) and Step 2 (रुजु) agreed
  checkerNote?: string;
  likelyProblems?: LikelyProblem[]; // top 2 from जाँच AI with visible reasons
  needAnotherPhoto: boolean;
  photoTip?: string;
  whatHappened: string; // के भयो
  doToday: string[]; // अब के गर्ने
  doNotDo: string[]; // के नगर्ने
  prevention: string[];
  naturalRecipeIds: string[];
  allowedPesticideIds: string[];
  extraAdvice: string;
  missingInfoNote?: string;
  isPoisoningEmergency?: boolean;
  sourceNote: string;
  followUp?: FollowUpResult;
}

export interface UserDistrictAlert {
  id: string;
  districtId: string;
  plantId: string;
  problemName: string;
  severity: 'mild' | 'moderate' | 'severe';
  date: string;
  isDemo: false;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  structured?: {
    whatHappened: string;
    whatToDo: string;
    whatNotToDo: string;
    unsure?: boolean;
  };
  verified?: boolean;
  imageDataUrl?: string;
  timestamp: string;
  isEmergency?: boolean;
}

export interface FarmPlan {
  id: string;
  districtId: string;
  plantId: string;
  plantingDate: string;
  areaValue: number;
  areaUnit: 'ropani' | 'kattha' | 'bigha';
  completedTaskOffsets: number[];
}

export interface LedgerEntry {
  id: string;
  date: string;
  type: 'expense' | 'income';
  label: string;
  amount: number;
}

export interface WeatherResponse {
  available: boolean;
  districtId: string;
  districtName: string;
  fetchedAt: string;
  source: string;
  current?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    weatherCode: number;
  };
  daily?: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    rainProb: number;
    precipitationSum: number;
    windMax: number;
    weatherCode: number;
  }>;
  advice?: {
    canSpray: boolean;
    ne: string;
    en: string;
    irrigationNe: string;
    irrigationEn: string;
  };
  errorMessage?: {
    ne: string;
    en: string;
  };
}

// ============================================================================
// किसान बजार (Marketplace, Profiles, Private Chat & Moderation)
// ============================================================================
export type UserRole = 'farmer' | 'buyer';

export interface UserProfile {
  uid: string;
  name: string;
  role: UserRole;
  districtId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone: string;
  updatedAt?: unknown;
}

export type ListingStatus = 'active' | 'sold' | 'removed';

export interface MarketListing {
  id: string;
  ownerId: string;
  ownerName: string;
  cropId: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  districtId: string;
  harvestDate: string;
  photoDataUrl: string;
  notes: string;
  status: ListingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BuyerRequestStatus = 'open' | 'fulfilled' | 'removed';

export interface BuyerRequest {
  id: string;
  ownerId: string;
  ownerName: string;
  cropId: string;
  cropName: string;
  neededQtyKg: number;
  targetPricePerKg: number;
  districtId: string;
  neededByDate: string;
  notes: string;
  status: BuyerRequestStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateChat {
  id: string;
  participantIds: string[];
  participant1Id: string;
  participant1Name: string;
  participant2Id: string;
  participant2Name: string;
  listingId: string;
  listingKind: 'listing' | 'buyerRequest';
  listingTitle: string;
  phoneConsent1: boolean;
  phoneConsent2: boolean;
  lastMessageText: string;
  lastSenderId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MarketChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt?: unknown;
}

export type ReportTargetType = 'listing' | 'buyerRequest' | 'user';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  targetOwnerId: string;
  targetLabel: string;
  reason: string;
  status: ReportStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

