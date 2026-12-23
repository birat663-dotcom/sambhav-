import { Lang } from '../data/farmData';

export interface DemoListingSeed {
  id: string;
  cropId: string;
  cropName: { ne: string; en: string };
  quantityKg: number;
  pricePerKg: number;
  districtId: string;
  harvestDate: string;
  notes: { ne: string; en: string };
  sellerLabel: { ne: string; en: string };
}

export interface DemoBuyerRequestSeed {
  id: string;
  cropId: string;
  cropName: { ne: string; en: string };
  neededQtyKg: number;
  targetPricePerKg: number;
  districtId: string;
  neededByDate: string;
  notes: { ne: string; en: string };
  buyerLabel: { ne: string; en: string };
}

export const DEMO_LISTINGS_SEED: DemoListingSeed[] = [
  {
    id: 'demo-tomato-kavre',
    cropId: 'tomato',
    cropName: { ne: 'गोलभेडा (नमुना)', en: 'Tomato (Sample)' },
    quantityKg: 120,
    pricePerKg: 65,
    districtId: 'kavre',
    harvestDate: '2026-12-26',
    sellerLabel: { ne: 'नमुना किसान — काभ्रे', en: 'Sample Farmer — Kavre' },
    notes: {
      ne: 'नमुना पोस्ट: टनेलमा फलेको ताजा गोलभेडा। वास्तविक बिक्री होइन।',
      en: 'Sample post: Fresh tunnel-grown tomatoes. Not a real listing.',
    },
  },
  {
    id: 'demo-potato-kathmandu',
    cropId: 'potato',
    cropName: { ne: 'आलु (नमुना)', en: 'Potato (Sample)' },
    quantityKg: 250,
    pricePerKg: 48,
    districtId: 'kathmandu',
    harvestDate: '2026-12-25',
    sellerLabel: { ne: 'नमुना किसान — काठमाडौं', en: 'Sample Farmer — Kathmandu' },
    notes: {
      ne: 'नमुना पोस्ट: रातो आलु, बोरामा तयार। वास्तविक बिक्री होइन।',
      en: 'Sample post: Red potatoes packed in sacks. Not a real listing.',
    },
  },
  {
    id: 'demo-cauliflower-chitwan',
    cropId: 'cauliflower',
    cropName: { ne: 'काउली (नमुना)', en: 'Cauliflower (Sample)' },
    quantityKg: 90,
    pricePerKg: 55,
    districtId: 'chitwan',
    harvestDate: '2026-12-24',
    sellerLabel: { ne: 'नमुना किसान — चितवन', en: 'Sample Farmer — Chitwan' },
    notes: {
      ne: 'नमुना पोस्ट: सफा र कसिलो काउली। वास्तविक बिक्री होइन।',
      en: 'Sample post: Fresh firm cauliflower. Not a real listing.',
    },
  },
  {
    id: 'demo-rice-morang',
    cropId: 'rice',
    cropName: { ne: 'धान (नमुना)', en: 'Rice (Sample)' },
    quantityKg: 300,
    pricePerKg: 42,
    districtId: 'morang',
    harvestDate: '2026-12-28',
    sellerLabel: { ne: 'नमुना किसान — मोरङ', en: 'Sample Farmer — Morang' },
    notes: {
      ne: 'नमुना पोस्ट: सुकाएको सफा धान। वास्तविक बिक्री होइन।',
      en: 'Sample post: Clean dried paddy rice. Not a real listing.',
    },
  },
];

export const DEMO_REQUESTS_SEED: DemoBuyerRequestSeed[] = [
  {
    id: 'demo-req-tomato-ktm',
    cropId: 'tomato',
    cropName: { ne: 'गोलभेडा (नमुना)', en: 'Tomato (Sample)' },
    neededQtyKg: 200,
    targetPricePerKg: 60,
    districtId: 'kathmandu',
    neededByDate: '2026-12-27',
    buyerLabel: { ne: 'नमुना खरिदकर्ता — काठमाडौं', en: 'Sample Buyer — Kathmandu' },
    notes: {
      ne: 'नमुना माग: ताजा गोलभेडा चाहिएको। वास्तविक माग होइन।',
      en: 'Sample request: Looking for fresh tomatoes. Not a real order.',
    },
  },
  {
    id: 'demo-req-chili-morang',
    cropId: 'chili',
    cropName: { ne: 'खुर्सानी (नमुना)', en: 'Chili (Sample)' },
    neededQtyKg: 50,
    targetPricePerKg: 120,
    districtId: 'morang',
    neededByDate: '2026-12-29',
    buyerLabel: { ne: 'नमुना खरिदकर्ता — मोरङ', en: 'Sample Buyer — Morang' },
    notes: {
      ne: 'नमुना माग: हरियो खुर्सानी। वास्तविक माग होइन।',
      en: 'Sample request: Fresh green chili. Not a real order.',
    },
  },
];

export function isDemoListingNote(notes: string, cropName: string, ownerName: string): boolean {
  const combined = `${notes} ${cropName} ${ownerName}`.toLowerCase();
  return combined.includes('नमुना') || combined.includes('sample');
}

export function getDemoSeedLabel(lang: Lang): string {
  return lang === 'ne' ? 'नमुना' : 'Sample';
}
