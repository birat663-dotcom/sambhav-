import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Database,
  Edit3,
  Flag,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserCog,
  X,
} from 'lucide-react';
import {
  Lang,
  NEPAL_DISTRICTS,
  PLANTS,
  REFERENCE_MARKET_PRICES,
} from '../data/farmData';
import {
  DEMO_LISTINGS_SEED,
  DEMO_REQUESTS_SEED,
  isDemoListingNote,
} from '../data/marketDemo';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import {
  BuyerRequest,
  MarketListing,
  PrivateChat,
  ReportTargetType,
  UserRole,
} from '../utils/types';
import { compressImageFile, todayIso } from '../utils/helpers';
import { AuthGate } from '../components/AuthGate';
import { MarketChatRoom } from '../components/MarketChatRoom';
import { ReadAloudButton } from '../components/SharedUI';
import { ClipboardClasp } from '../components/ClinicIcons';

type MarketTab = 'listings' | 'requests' | 'mine' | 'chats';

interface MarketplacePageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
}

function getDistrictLabel(districtId: string, lang: Lang): string {
  return NEPAL_DISTRICTS.find((d) => d.id === districtId)?.name[lang] || districtId;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'item';
}

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
}) => {
  return (
    <AuthGate lang={lang}>
      <MarketplaceContent lang={lang} isSpeaking={isSpeaking} onReadAloud={onReadAloud} />
    </AuthGate>
  );
};

const MarketplaceContent: React.FC<MarketplacePageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
}) => {
  const { firebaseUser, profile, privateInfo, blockedIds, isAdmin, logout, saveProfile } = useAuth();
  const uid = firebaseUser?.uid || '';
  const [seedingDemo, setSeedingDemo] = useState(false);

  const [tab, setTab] = useState<MarketTab>('listings');
  const [searchText, setSearchText] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');

  const [listings, setListings] = useState<MarketListing[]>([]);
  const [buyerRequests, setBuyerRequests] = useState<BuyerRequest[]>([]);
  const [myListings, setMyListings] = useState<MarketListing[]>([]);
  const [myRequests, setMyRequests] = useState<BuyerRequest[]>([]);
  const [chats, setChats] = useState<PrivateChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Listing create/edit modal
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<MarketListing | null>(null);
  const [lCropId, setLCropId] = useState(PLANTS[0]?.id || 'tomato');
  const [lCropName, setLCropName] = useState('');
  const [lQty, setLQty] = useState('');
  const [lPrice, setLPrice] = useState('');
  const [lDistrict, setLDistrict] = useState(profile?.districtId || 'kathmandu');
  const [lHarvestDate, setLHarvestDate] = useState(todayIso());
  const [lPhoto, setLPhoto] = useState('');
  const [lNotes, setLNotes] = useState('');
  const [lSaving, setLSaving] = useState(false);

  // Buyer request create/edit modal
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<BuyerRequest | null>(null);
  const [rCropId, setRCropId] = useState(PLANTS[0]?.id || 'tomato');
  const [rCropName, setRCropName] = useState('');
  const [rQty, setRQty] = useState('');
  const [rTargetPrice, setRTargetPrice] = useState('');
  const [rDistrict, setRDistrict] = useState(profile?.districtId || 'kathmandu');
  const [rDate, setRDate] = useState(todayIso());
  const [rNotes, setRNotes] = useState('');
  const [rSaving, setRSaving] = useState(false);

  // Profile edit modal
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [pName, setPName] = useState(profile?.name || '');
  const [pRole, setPRole] = useState<UserRole>(profile?.role || 'farmer');
  const [pDistrict, setPDistrict] = useState(profile?.districtId || 'kathmandu');
  const [pPhone, setPPhone] = useState(privateInfo?.phone || '');
  const [pSaving, setPSaving] = useState(false);

  // Report modal
  const [reportTarget, setReportTarget] = useState<{
    type: ReportTargetType;
    id: string;
    ownerId: string;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  // Real-time public marketplace feed (bounded queries aligned with Firestore rules)
  useEffect(() => {
    if (!uid) return;

    const listingsQ = query(
      collection(db, 'listings'),
      where('status', 'in', ['active', 'sold']),
      limit(60)
    );
    const unsubListings = onSnapshot(
      listingsQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MarketListing, 'id'>),
        }));
        rows.sort((a, b) => {
          const at = (a.updatedAt as { seconds?: number })?.seconds || 0;
          const bt = (b.updatedAt as { seconds?: number })?.seconds || 0;
          return bt - at;
        });
        setListings(rows);
      },
      (err) => {
        console.error('Listings query error:', err);
        setErrorMsg(lang === 'ne' ? 'बाली सूची लोड गर्न सकिएन।' : 'Could not load listings.');
      }
    );

    const requestsQ = query(
      collection(db, 'buyerRequests'),
      where('status', 'in', ['open', 'fulfilled']),
      limit(60)
    );
    const unsubRequests = onSnapshot(
      requestsQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BuyerRequest, 'id'>),
        }));
        rows.sort((a, b) => {
          const at = (a.updatedAt as { seconds?: number })?.seconds || 0;
          const bt = (b.updatedAt as { seconds?: number })?.seconds || 0;
          return bt - at;
        });
        setBuyerRequests(rows);
      },
      (err) => {
        console.error('Buyer requests query error:', err);
        setErrorMsg(lang === 'ne' ? 'खरिद माग लोड गर्न सकिएन।' : 'Could not load buyer requests.');
      }
    );

    const myListingsQ = query(
      collection(db, 'listings'),
      where('ownerId', '==', uid),
      limit(40)
    );
    const unsubMyListings = onSnapshot(
      myListingsQ,
      (snap) => {
        setMyListings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MarketListing, 'id'>) }))
        );
      },
      (err) => {
        console.error('My listings query error:', err);
      }
    );

    const myRequestsQ = query(
      collection(db, 'buyerRequests'),
      where('ownerId', '==', uid),
      limit(40)
    );
    const unsubMyRequests = onSnapshot(
      myRequestsQ,
      (snap) => {
        setMyRequests(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BuyerRequest, 'id'>) }))
        );
      },
      (err) => {
        console.error('My requests query error:', err);
      }
    );

    const chatsQ = query(
      collection(db, 'chats'),
      where('participantIds', 'array-contains', uid),
      limit(50)
    );
    const unsubChats = onSnapshot(
      chatsQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PrivateChat, 'id'>),
        }));
        rows.sort((a, b) => {
          const at = (a.updatedAt as { seconds?: number })?.seconds || 0;
          const bt = (b.updatedAt as { seconds?: number })?.seconds || 0;
          return bt - at;
        });
        setChats(rows);
      },
      (err) => {
        console.error('Chats query error:', err);
        setErrorMsg(lang === 'ne' ? 'सन्देशहरू लोड गर्न सकिएन।' : 'Could not load chats.');
      }
    );

    return () => {
      unsubListings();
      unsubRequests();
      unsubMyListings();
      unsubMyRequests();
      unsubChats();
    };
  }, [uid, lang]);

  const handleAdminSeedDemo = async () => {
    if (!uid || !isAdmin || seedingDemo) return;
    setSeedingDemo(true);
    setErrorMsg(null);
    try {
      let count = 0;
      for (const item of DEMO_LISTINGS_SEED) {
        if (listings.some((l) => l.id === item.id)) continue;
        await setDoc(doc(db, 'listings', item.id), {
          ownerId: uid,
          ownerName: item.sellerLabel.ne,
          cropId: item.cropId,
          cropName: item.cropName.ne,
          quantityKg: item.quantityKg,
          pricePerKg: item.pricePerKg,
          districtId: item.districtId,
          harvestDate: item.harvestDate,
          photoDataUrl: '',
          notes: item.notes.ne,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        count += 1;
      }
      for (const req of DEMO_REQUESTS_SEED) {
        if (buyerRequests.some((r) => r.id === req.id)) continue;
        await setDoc(doc(db, 'buyerRequests', req.id), {
          ownerId: uid,
          ownerName: req.buyerLabel.ne,
          cropId: req.cropId,
          cropName: req.cropName.ne,
          neededQtyKg: req.neededQtyKg,
          targetPricePerKg: req.targetPricePerKg,
          districtId: req.districtId,
          neededByDate: req.neededByDate,
          notes: req.notes.ne,
          status: 'open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        count += 1;
      }
      showToast(
        count > 0
          ? lang === 'ne'
            ? `${count} वटा "नमुना" पोस्ट डेटाबेसमा थपियो।`
            : `Saved ${count} "नमुना" demo posts to Firestore.`
          : lang === 'ne'
          ? '"नमुना" पोस्टहरू पहिले नै छन्।'
          : 'Demo posts already exist.'
      );
    } catch (err) {
      console.error('Seed demo error:', err);
      setErrorMsg(lang === 'ne' ? 'नमुना पोस्ट थप्न सकिएन।' : 'Could not seed demo posts.');
    } finally {
      setSeedingDemo(false);
    }
  };

  const filteredListings = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return listings.filter((item) => {
      if (blockedIds.includes(item.ownerId)) return false;
      if (filterCrop && item.cropId !== filterCrop) return false;
      if (filterDistrict && item.districtId !== filterDistrict) return false;
      if (
        q &&
        !item.cropName.toLowerCase().includes(q) &&
        !item.ownerName.toLowerCase().includes(q) &&
        !item.notes.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [listings, blockedIds, filterCrop, filterDistrict, searchText]);

  const filteredRequests = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return buyerRequests.filter((item) => {
      if (blockedIds.includes(item.ownerId)) return false;
      if (filterCrop && item.cropId !== filterCrop) return false;
      if (filterDistrict && item.districtId !== filterDistrict) return false;
      if (
        q &&
        !item.cropName.toLowerCase().includes(q) &&
        !item.ownerName.toLowerCase().includes(q) &&
        !item.notes.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [buyerRequests, blockedIds, filterCrop, filterDistrict, searchText]);

  const openNewListing = () => {
    setEditingListing(null);
    setLCropId(PLANTS[0]?.id || 'tomato');
    setLCropName('');
    setLQty('');
    setLPrice('');
    setLDistrict(profile?.districtId || 'kathmandu');
    setLHarvestDate(todayIso());
    setLPhoto('');
    setLNotes('');
    setErrorMsg(null);
    setListingModalOpen(true);
  };

  const openEditListing = (item: MarketListing) => {
    setEditingListing(item);
    setLCropId(item.cropId);
    setLCropName(item.cropId === 'other' ? item.cropName : '');
    setLQty(String(item.quantityKg));
    setLPrice(String(item.pricePerKg));
    setLDistrict(item.districtId);
    setLHarvestDate(item.harvestDate);
    setLPhoto(item.photoDataUrl);
    setLNotes(item.notes);
    setErrorMsg(null);
    setListingModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const compressed = await compressImageFile(file, 420, 0.58);
      if (compressed.dataUrl.length > 148000) {
        const extra = await compressImageFile(file, 320, 0.45);
        if (extra.dataUrl.length > 148000) {
          setErrorMsg(lang === 'ne' ? 'फोटो धेरै ठूलो भयो। अर्को सानो फोटो छान्नुहोस्।' : 'Photo too large. Choose a smaller photo.');
          return;
        }
        setLPhoto(extra.dataUrl);
        return;
      }
      setLPhoto(compressed.dataUrl);
    } catch {
      setErrorMsg(lang === 'ne' ? 'फोटो पढ्न सकिएन।' : 'Could not load image.');
    }
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !profile) return;
    const qty = Number(lQty);
    const price = Number(lPrice);
    if (!qty || qty <= 0 || qty > 100000) {
      setErrorMsg(lang === 'ne' ? 'सही परिमाण (केजी) लेख्नुहोस्।' : 'Enter a valid quantity in kg.');
      return;
    }
    if (!price || price <= 0 || price > 50000) {
      setErrorMsg(lang === 'ne' ? 'सही मूल्य (प्रति केजी) लेख्नुहोस्।' : 'Enter a valid price per kg.');
      return;
    }
    const resolvedCropName =
      lCropId === 'other'
        ? lCropName.trim().slice(0, 60)
        : PLANTS.find((p) => p.id === lCropId)?.name[lang] || lCropId;
    if (!resolvedCropName) {
      setErrorMsg(lang === 'ne' ? 'बालीको नाम लेख्नुहोस्।' : 'Enter crop name.');
      return;
    }

    setLSaving(true);
    setErrorMsg(null);
    try {
      const safeCropId = sanitizeId(lCropId);
      if (editingListing) {
        await updateDoc(doc(db, 'listings', editingListing.id), {
          ownerName: profile.name.slice(0, 60),
          cropId: safeCropId,
          cropName: resolvedCropName,
          quantityKg: qty,
          pricePerKg: price,
          districtId: sanitizeId(lDistrict),
          harvestDate: lHarvestDate,
          photoDataUrl: lPhoto,
          notes: lNotes.trim().slice(0, 300),
          status: editingListing.status === 'sold' ? 'sold' : 'active',
          updatedAt: serverTimestamp(),
        });
        showToast(lang === 'ne' ? 'पोस्ट अपडेट भयो।' : 'Listing updated.');
      } else {
        await addDoc(collection(db, 'listings'), {
          ownerId: uid,
          ownerName: profile.name.slice(0, 60),
          cropId: safeCropId,
          cropName: resolvedCropName,
          quantityKg: qty,
          pricePerKg: price,
          districtId: sanitizeId(lDistrict),
          harvestDate: lHarvestDate,
          photoDataUrl: lPhoto,
          notes: lNotes.trim().slice(0, 300),
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(lang === 'ne' ? 'बाली बिक्रीमा राखियो।' : 'Listing published.');
      }
      setListingModalOpen(false);
    } catch (err) {
      console.error('Save listing failed:', err);
      setErrorMsg(lang === 'ne' ? 'पोस्ट सेभ गर्न सकिएन।' : 'Could not save listing.');
    } finally {
      setLSaving(false);
    }
  };

  const handleToggleListingSold = async (item: MarketListing) => {
    try {
      await updateDoc(doc(db, 'listings', item.id), {
        status: item.status === 'sold' ? 'active' : 'sold',
        updatedAt: serverTimestamp(),
      });
      showToast(
        item.status === 'sold'
          ? lang === 'ne'
            ? 'फेरि बिक्रीमा राखियो।'
            : 'Marked active again.'
          : lang === 'ne'
          ? 'बिक्री भइसक्यो भनेर चिन्ह लगाइयो।'
          : 'Marked as sold.'
      );
    } catch (err) {
      console.error('Toggle sold failed:', err);
      setErrorMsg(lang === 'ne' ? 'स्थिति बदल्न सकिएन।' : 'Could not update status.');
    }
  };

  const handleDeleteListing = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'listings', id));
      showToast(lang === 'ne' ? 'पोस्ट हटाइयो।' : 'Listing deleted.');
    } catch (err) {
      console.error('Delete listing failed:', err);
      setErrorMsg(lang === 'ne' ? 'पोस्ट हटाउन सकिएन।' : 'Could not delete listing.');
    }
  };

  const openNewRequest = () => {
    setEditingRequest(null);
    setRCropId(PLANTS[0]?.id || 'tomato');
    setRCropName('');
    setRQty('');
    setRTargetPrice('');
    setRDistrict(profile?.districtId || 'kathmandu');
    setRDate(todayIso());
    setRNotes('');
    setErrorMsg(null);
    setRequestModalOpen(true);
  };

  const openEditRequest = (item: BuyerRequest) => {
    setEditingRequest(item);
    setRCropId(item.cropId);
    setRCropName(item.cropId === 'other' ? item.cropName : '');
    setRQty(String(item.neededQtyKg));
    setRTargetPrice(item.targetPricePerKg ? String(item.targetPricePerKg) : '');
    setRDistrict(item.districtId);
    setRDate(item.neededByDate);
    setRNotes(item.notes);
    setErrorMsg(null);
    setRequestModalOpen(true);
  };

  const handleSaveRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !profile) return;
    const qty = Number(rQty);
    const targetPrice = rTargetPrice.trim() ? Number(rTargetPrice) : 0;
    if (!qty || qty <= 0 || qty > 100000) {
      setErrorMsg(lang === 'ne' ? 'सही परिमाण लेख्नुहोस्।' : 'Enter a valid quantity.');
      return;
    }
    if (targetPrice < 0 || targetPrice > 50000 || Number.isNaN(targetPrice)) {
      setErrorMsg(lang === 'ne' ? 'सही अनुमानित मूल्य लेख्नुहोस्।' : 'Enter a valid target price.');
      return;
    }
    const resolvedCropName =
      rCropId === 'other'
        ? rCropName.trim().slice(0, 60)
        : PLANTS.find((p) => p.id === rCropId)?.name[lang] || rCropId;
    if (!resolvedCropName) {
      setErrorMsg(lang === 'ne' ? 'बालीको नाम लेख्नुहोस्।' : 'Enter crop name.');
      return;
    }

    setRSaving(true);
    setErrorMsg(null);
    try {
      const safeCropId = sanitizeId(rCropId);
      if (editingRequest) {
        await updateDoc(doc(db, 'buyerRequests', editingRequest.id), {
          ownerName: profile.name.slice(0, 60),
          cropId: safeCropId,
          cropName: resolvedCropName,
          neededQtyKg: qty,
          targetPricePerKg: targetPrice,
          districtId: sanitizeId(rDistrict),
          neededByDate: rDate,
          notes: rNotes.trim().slice(0, 300),
          status: editingRequest.status === 'fulfilled' ? 'fulfilled' : 'open',
          updatedAt: serverTimestamp(),
        });
        showToast(lang === 'ne' ? 'माग अपडेट भयो।' : 'Request updated.');
      } else {
        await addDoc(collection(db, 'buyerRequests'), {
          ownerId: uid,
          ownerName: profile.name.slice(0, 60),
          cropId: safeCropId,
          cropName: resolvedCropName,
          neededQtyKg: qty,
          targetPricePerKg: targetPrice,
          districtId: sanitizeId(rDistrict),
          neededByDate: rDate,
          notes: rNotes.trim().slice(0, 300),
          status: 'open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(lang === 'ne' ? 'खरिद माग राखियो।' : 'Buyer request posted.');
      }
      setRequestModalOpen(false);
    } catch (err) {
      console.error('Save request failed:', err);
      setErrorMsg(lang === 'ne' ? 'माग सेभ गर्न सकिएन।' : 'Could not save request.');
    } finally {
      setRSaving(false);
    }
  };

  const handleToggleRequestFulfilled = async (item: BuyerRequest) => {
    try {
      await updateDoc(doc(db, 'buyerRequests', item.id), {
        status: item.status === 'fulfilled' ? 'open' : 'fulfilled',
        updatedAt: serverTimestamp(),
      });
      showToast(lang === 'ne' ? 'स्थिति अपडेट भयो।' : 'Status updated.');
    } catch (err) {
      console.error('Toggle request failed:', err);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'buyerRequests', id));
      showToast(lang === 'ne' ? 'माग हटाइयो।' : 'Request deleted.');
    } catch (err) {
      console.error('Delete request failed:', err);
    }
  };

  const handleStartChat = async (
    partnerUid: string,
    partnerName: string,
    listingId: string,
    listingKind: 'listing' | 'buyerRequest',
    listingTitle: string
  ) => {
    if (!uid || !profile || partnerUid === uid) return;
    if (blockedIds.includes(partnerUid)) {
      setErrorMsg(
        lang === 'ne'
          ? 'तपाईंले यो प्रयोगकर्तालाई ब्लक गर्नुभएको छ।'
          : 'You blocked this user.'
      );
      return;
    }

    const existing = chats.find(
      (c) =>
        c.listingId === listingId &&
        c.participantIds.includes(uid) &&
        c.participantIds.includes(partnerUid)
    );
    if (existing) {
      setActiveChatId(existing.id);
      setTab('chats');
      return;
    }

    const sorted = [uid, partnerUid].sort();
    const p1IsMe = sorted[0] === uid;
    const chatId = `${sanitizeId(sorted[0])}_${sanitizeId(sorted[1])}_${sanitizeId(listingId)}`.slice(
      0,
      128
    );

    try {
      await setDoc(doc(db, 'chats', chatId), {
        participantIds: sorted,
        participant1Id: sorted[0],
        participant1Name: (p1IsMe ? profile.name : partnerName).slice(0, 60),
        participant2Id: sorted[1],
        participant2Name: (p1IsMe ? partnerName : profile.name).slice(0, 60),
        listingId: sanitizeId(listingId),
        listingKind,
        listingTitle: listingTitle.slice(0, 80),
        phoneConsent1: false,
        phoneConsent2: false,
        lastMessageText: '',
        lastSenderId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveChatId(chatId);
      setTab('chats');
    } catch (err) {
      console.error('Create chat failed:', err);
      setErrorMsg(lang === 'ne' ? 'च्याट सुरु गर्न सकिएन।' : 'Could not start chat.');
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !reportTarget) return;
    const reason = reportReason.trim();
    if (reason.length < 3) return;
    setReportSubmitting(true);
    try {
      await addDoc(collection(db, 'reports'), {
        reporterId: uid,
        targetType: reportTarget.type,
        targetId: sanitizeId(reportTarget.id),
        targetOwnerId: sanitizeId(reportTarget.ownerId),
        targetLabel: reportTarget.label.slice(0, 120),
        reason: reason.slice(0, 300),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReportTarget(null);
      setReportReason('');
      showToast(lang === 'ne' ? 'उजुरी दर्ता भयो।' : 'Report submitted.');
    } catch (err) {
      console.error('Report submit failed:', err);
      setErrorMsg(lang === 'ne' ? 'उजुरी पठाउन सकिएन।' : 'Could not send report.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleSaveProfileEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pName.trim().length < 2) return;
    setPSaving(true);
    try {
      await saveProfile({
        name: pName.trim(),
        role: pRole,
        districtId: pDistrict,
        phone: pPhone.trim(),
      });
      setProfileModalOpen(false);
      showToast(lang === 'ne' ? 'प्रोफाइल अपडेट भयो।' : 'Profile updated.');
    } catch {
      setErrorMsg(lang === 'ne' ? 'प्रोफाइल सेभ गर्न सकिएन।' : 'Could not update profile.');
    } finally {
      setPSaving(false);
    }
  };

  const readText =
    lang === 'ne'
      ? 'किसान बजारमा किसानले बाली बिक्रीमा राख्न र खरिदकर्ताले आवश्यक बाली खोज्न सक्नुहुन्छ। सामान नहेरी अग्रिम पैसा नपठाउनुहोस्। एपभित्र भुक्तानी हुँदैन र फोन नम्बर दुवैको सहमति बिना गोप्य रहन्छ।'
      : 'In Kisan Bazar, farmers post crops for sale and buyers post what they need. Never send advance money before inspecting goods. No in-app payments, and phone numbers stay hidden unless both agree.';

  const activeChatObj = chats.find((c) => c.id === activeChatId);

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="overflow-hidden rounded-2xl clinic-slip">
        <ClipboardClasp title={lang === 'ne' ? 'किसान बजार (सिधै किनबेच)' : 'Kisan Bazar (Direct Market)'} />
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#261E16]">
              {lang === 'ne' ? 'किसान बजार' : 'Farmer & Buyer Market'}
            </h1>
            <p className="mt-0.5 text-sm text-[#5A4D40]">
              {profile?.name} ·{' '}
              {profile?.role === 'farmer'
                ? lang === 'ne'
                  ? 'किसान'
                  : 'Farmer'
                : lang === 'ne'
                ? 'खरिदकर्ता'
                : 'Buyer'}{' '}
              · {profile ? getDistrictLabel(profile.districtId, lang) : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ReadAloudButton
              lang={lang}
              isSpeaking={isSpeaking}
              onClick={() => onReadAloud(readText)}
            />
            <button
              type="button"
              onClick={() => {
                setPName(profile?.name || '');
                setPRole(profile?.role || 'farmer');
                setPDistrict(profile?.districtId || 'kathmandu');
                setPPhone(privateInfo?.phone || '');
                setProfileModalOpen(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBFA6] bg-white px-3 text-xs font-bold text-[#261E16]"
            >
              <UserCog className="h-4 w-4 text-[#216835]" />
              <span>{lang === 'ne' ? 'प्रोफाइल' : 'Profile'}</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBFA6] bg-white px-3 text-xs font-bold text-[#5A4D40]"
            >
              <LogOut className="h-4 w-4" />
              <span>{lang === 'ne' ? 'लगआउट' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mandatory Safety Banner */}
      <div className="rounded-2xl border border-[#E5C9A8] bg-[#FFF7EA] px-4 py-3 text-sm font-bold text-[#7A3F12] flex items-start gap-2.5">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-[#9A5114]" />
        <span>
          {lang === 'ne'
            ? 'सामान नहेरी अग्रिम पैसा नपठाउनुहोस्। यो एपभित्र कुनै अनलाइन भुक्तानी हुँदैन।'
            : 'Do not send advance money without inspecting the goods. No payments are processed inside this app.'}
        </span>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#B8D8BC] bg-[#ECF3E8] px-4 py-2.5 text-sm font-bold text-[#184E27] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-[#E5B8B0] bg-[#FDECE8] px-4 py-2.5 text-sm font-semibold text-[#9C2415]">
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs + Quick Post Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'listings', label: lang === 'ne' ? `बिक्रीमा बाली (${filteredListings.length})` : `Listings (${filteredListings.length})`, icon: Package },
              { id: 'requests', label: lang === 'ne' ? `खरिद माग (${filteredRequests.length})` : `Buyer Needs (${filteredRequests.length})`, icon: ShoppingBag },
              { id: 'mine', label: lang === 'ne' ? 'मेरो पोस्ट' : 'My Posts', icon: Edit3 },
              { id: 'chats', label: lang === 'ne' ? `सन्देश (${chats.length})` : `Chats (${chats.length})`, icon: MessageCircle },
            ] as Array<{ id: MarketTab; label: string; icon: React.FC<{ className?: string }> }>
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  if (t.id !== 'chats') setActiveChatId(null);
                }}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-bold ${
                  active
                    ? 'border-[#216835] bg-[#216835] text-white'
                    : 'border-[#DCD5C0] bg-[#FFFCF4] text-[#261E16] hover:bg-[#ECF3E8]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openNewListing}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white hover:bg-[#184E27]"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'ne' ? 'बाली बिक्रीमा राख्नुहोस्' : 'Post Crop'}</span>
          </button>
          <button
            type="button"
            onClick={openNewRequest}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7B5130] px-4 text-sm font-bold text-white hover:bg-[#5E3C22]"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'ne' ? 'खरिद माग राख्नुहोस्' : 'Post Need'}</span>
          </button>
        </div>
      </div>

      {/* Filters (Listings & Buyer Requests tabs) */}
      {(tab === 'listings' || tab === 'requests') && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#7B6D5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={lang === 'ne' ? 'बाली वा नाम खोज्नुहोस्...' : 'Search crop or name...'}
              className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white pl-10 pr-3 text-sm"
            />
          </div>
          <select
            value={filterCrop}
            onChange={(e) => setFilterCrop(e.target.value)}
            className="min-h-[46px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
          >
            <option value="">{lang === 'ne' ? 'सबै बाली' : 'All Crops'}</option>
            {PLANTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name[lang]}
              </option>
            ))}
            <option value="other">{lang === 'ne' ? 'अन्य बाली' : 'Other Crop'}</option>
          </select>
          <select
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            className="min-h-[46px] rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
          >
            <option value="">{lang === 'ne' ? 'सबै जिल्ला' : 'All Districts'}</option>
            {NEPAL_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name[lang]}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* TAB: Farmer Listings */}
      {tab === 'listings' && (
        <div className="space-y-4">
          {listings.length === 0 && (
            <div className="rounded-2xl border border-[#E5C9A8] bg-[#FFF7EA] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#7A3F12]">
                  {lang === 'ne'
                    ? 'अहिले वास्तविक बिक्री पोस्ट राखिएको छैन — तल "नमुना" उदाहरण हेर्नुहोस्।'
                    : 'No real listings yet — preview clearly marked "नमुना" sample cards below.'}
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={seedingDemo}
                    onClick={() => void handleAdminSeedDemo()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#216835] px-3.5 text-xs font-bold text-white disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5" />
                    <span>
                      {seedingDemo
                        ? lang === 'ne'
                          ? 'थपिँदैछ...'
                          : 'Saving...'
                        : lang === 'ne'
                        ? '"नमुना" डेटाबेसमा थप्नुहोस्'
                        : 'Save Sample Posts to DB'}
                    </span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {DEMO_LISTINGS_SEED.map((d) => (
                  <article
                    key={d.id}
                    className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#261E16]">{d.cropName[lang]}</h3>
                      <span className="shrink-0 rounded-md bg-[#F7E5C8] px-2 py-0.5 text-[11px] font-bold text-[#7A3F12]">
                        {lang === 'ne' ? 'नमुना' : 'Sample'}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-[#184E27]">
                      रु {d.pricePerKg} <span className="text-xs font-normal text-[#5A4D40]">/ {lang === 'ne' ? 'केजी' : 'kg'}</span>
                    </p>
                    <p className="text-xs text-[#4A3E31]">
                      {d.quantityKg} kg · {getDistrictLabel(d.districtId, lang)}
                    </p>
                    <p className="text-xs text-[#5A4D40]">{d.sellerLabel[lang]}</p>
                    <p className="text-[11px] text-[#7A6A57]">{d.notes[lang]}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.length > 0 && filteredListings.length === 0 && (
              <div className="col-span-full rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-8 text-center text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? 'तपाईंले खोज्नुभएको बाली वा जिल्लामा पोस्ट भेटिएन।'
                  : 'No listings match your filter.'}
              </div>
            )}

            {filteredListings.map((item) => {
              const refPrice = REFERENCE_MARKET_PRICES.find((r) => r.cropId === item.cropId);
              const isMine = item.ownerId === uid;
              const isDemo = isDemoListingNote(item.notes, item.cropName, item.ownerName);
              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] flex flex-col"
                >
                  {item.photoDataUrl ? (
                    <img
                      src={item.photoDataUrl}
                      alt={item.cropName}
                      className="h-44 w-full object-cover bg-[#EDE7D9]"
                    />
                  ) : (
                    <div className="h-32 w-full bg-[#ECF3E8] flex items-center justify-center text-[#216835]">
                      <Package className="h-10 w-10 opacity-60" />
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#261E16]">{item.cropName}</h3>
                      <div className="flex items-center gap-1 shrink-0">
                        {isDemo && (
                          <span className="rounded-lg bg-[#F7E5C8] px-2 py-0.5 text-xs font-bold text-[#7A3F12]">
                            {lang === 'ne' ? 'नमुना' : 'Sample'}
                          </span>
                        )}
                        {item.status === 'sold' && (
                          <span className="rounded-lg bg-[#E9E2D4] px-2.5 py-0.5 text-xs font-bold text-[#6E492A]">
                            {lang === 'ne' ? 'बिक्री भयो' : 'Sold'}
                          </span>
                        )}
                      </div>
                    </div>

                  <p className="text-xl font-bold text-[#184E27]">
                    रु {item.pricePerKg.toLocaleString('en-US')}{' '}
                    <span className="text-sm font-medium text-[#5A4D40]">
                      / {lang === 'ne' ? 'केजी' : 'kg'}
                    </span>
                  </p>

                  {refPrice && (
                    <div className="rounded-xl border border-[#D4E2CF] bg-[#ECF3E8] px-3 py-2 text-xs text-[#184E27]">
                      <div className="font-bold">
                        {lang === 'ne' ? 'सन्दर्भ बजार भाउ:' : 'Reference market price:'} रु {refPrice.min}–{refPrice.max} / {refPrice.unit[lang]}
                      </div>
                      <div className="text-[11px] text-[#45684C]">
                        {refPrice.source[lang]} · {refPrice.date}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1 text-sm text-[#4A3E31]">
                    <p>
                      {lang === 'ne' ? 'परिमाण:' : 'Quantity:'}{' '}
                      <strong>{item.quantityKg} {lang === 'ne' ? 'केजी' : 'kg'}</strong>
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#7B5130]" />
                      <span>{getDistrictLabel(item.districtId, lang)}</span>
                    </p>
                    <p>
                      {lang === 'ne' ? 'टिप्ने / तयार मिति:' : 'Harvest date:'} {item.harvestDate}
                    </p>
                    <p>
                      {lang === 'ne' ? 'किसान:' : 'Farmer:'} <strong>{item.ownerName}</strong>
                    </p>
                    {item.notes && <p className="text-xs text-[#5A4D40] pt-1">{item.notes}</p>}
                  </div>

                  <div className="mt-auto pt-3 flex items-center gap-2">
                    {!isMine ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void handleStartChat(
                              item.ownerId,
                              item.ownerName,
                              item.id,
                              'listing',
                              `${item.cropName} (${item.quantityKg} kg)`
                            )
                          }
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#216835] px-3 text-sm font-bold text-white hover:bg-[#184E27]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>{lang === 'ne' ? 'कुराकानी गर्नुहोस्' : 'Chat'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReportTarget({
                              type: 'listing',
                              id: item.id,
                              ownerId: item.ownerId,
                              label: `${item.cropName} - ${item.ownerName}`,
                            });
                            setReportReason('');
                          }}
                          className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E5B8B0] bg-[#FDECE8] text-[#9C2415]"
                          aria-label={lang === 'ne' ? 'उजुरी' : 'Report'}
                        >
                          <Flag className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEditListing(item)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#CBBFA6] bg-white text-sm font-bold text-[#261E16]"
                      >
                        <Edit3 className="h-4 w-4" />
                        <span>{lang === 'ne' ? 'मेरो पोस्ट सम्पादन' : 'Edit My Post'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        </div>
      )}

      {/* TAB: Buyer Requests */}
      {tab === 'requests' && (
        <div className="space-y-4">
          {buyerRequests.length === 0 && (
            <div className="rounded-2xl border border-[#E5C9A8] bg-[#FFF7EA] p-4 space-y-3">
              <p className="text-sm font-bold text-[#7A3F12]">
                {lang === 'ne'
                  ? 'अहिले वास्तविक खरिद माग राखिएको छैन — तल "नमुना" उदाहरण हेर्नुहोस्।'
                  : 'No real buyer requests yet — preview "नमुना" sample requests below.'}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DEMO_REQUESTS_SEED.map((d) => (
                  <article
                    key={d.id}
                    className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#261E16]">
                        {lang === 'ne' ? `चाहिएको: ${d.cropName.ne}` : `Wanted: ${d.cropName.en}`}
                      </h3>
                      <span className="shrink-0 rounded-md bg-[#F7E5C8] px-2 py-0.5 text-[11px] font-bold text-[#7A3F12]">
                        {lang === 'ne' ? 'नमुना' : 'Sample'}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A3E31]">
                      {d.neededQtyKg} kg · रु {d.targetPricePerKg}/kg · {getDistrictLabel(d.districtId, lang)}
                    </p>
                    <p className="text-[11px] text-[#7A6A57]">{d.notes[lang]}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {buyerRequests.length > 0 && filteredRequests.length === 0 && (
              <div className="col-span-full rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-8 text-center text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? 'तपाईंको खोज अनुसार खरिद माग भेटिएन।'
                  : 'No buyer requests match your filter.'}
              </div>
            )}

            {filteredRequests.map((req) => {
              const isMine = req.ownerId === uid;
              const isDemo = isDemoListingNote(req.notes, req.cropName, req.ownerName);
              return (
                <article
                  key={req.id}
                  className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#261E16]">
                      {lang === 'ne' ? `चाहिएको: ${req.cropName}` : `Wanted: ${req.cropName}`}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0">
                      {isDemo && (
                        <span className="rounded-lg bg-[#F7E5C8] px-2 py-0.5 text-xs font-bold text-[#7A3F12]">
                          {lang === 'ne' ? 'नमुना' : 'Sample'}
                        </span>
                      )}
                      {req.status === 'fulfilled' && (
                        <span className="rounded-lg bg-[#E9E2D4] px-2.5 py-0.5 text-xs font-bold text-[#6E492A]">
                          {lang === 'ne' ? 'पूरा भयो' : 'Fulfilled'}
                        </span>
                      )}
                    </div>
                  </div>

                <div className="space-y-1 text-sm text-[#4A3E31]">
                  <p>
                    {lang === 'ne' ? 'आवश्यक परिमाण:' : 'Needed qty:'}{' '}
                    <strong>{req.neededQtyKg} {lang === 'ne' ? 'केजी' : 'kg'}</strong>
                  </p>
                  {req.targetPricePerKg > 0 && (
                    <p>
                      {lang === 'ne' ? 'दिने सोचेको भाउ:' : 'Target price:'}{' '}
                      <strong>रु {req.targetPricePerKg} / {lang === 'ne' ? 'केजी' : 'kg'}</strong>
                    </p>
                  )}
                  <p className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#7B5130]" />
                    <span>{getDistrictLabel(req.districtId, lang)}</span>
                  </p>
                  <p>
                    {lang === 'ne' ? 'चाहिने मिति:' : 'Needed by:'} {req.neededByDate}
                  </p>
                  <p>
                    {lang === 'ne' ? 'खरिदकर्ता:' : 'Buyer:'} <strong>{req.ownerName}</strong>
                  </p>
                  {req.notes && <p className="text-xs text-[#5A4D40] pt-1">{req.notes}</p>}
                </div>

                <div className="mt-auto pt-3 flex items-center gap-2">
                  {!isMine ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void handleStartChat(
                            req.ownerId,
                            req.ownerName,
                            req.id,
                            'buyerRequest',
                            `${lang === 'ne' ? 'माग' : 'Need'}: ${req.cropName}`
                          )
                        }
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7B5130] px-3 text-sm font-bold text-white hover:bg-[#5E3C22]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{lang === 'ne' ? 'सम्पर्क गर्नुहोस्' : 'Chat'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReportTarget({
                            type: 'buyerRequest',
                            id: req.id,
                            ownerId: req.ownerId,
                            label: `${req.cropName} demand - ${req.ownerName}`,
                          });
                          setReportReason('');
                        }}
                        className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E5B8B0] bg-[#FDECE8] text-[#9C2415]"
                        aria-label={lang === 'ne' ? 'उजुरी' : 'Report'}
                      >
                        <Flag className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEditRequest(req)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#CBBFA6] bg-white text-sm font-bold text-[#261E16]"
                    >
                      <Edit3 className="h-4 w-4" />
                      <span>{lang === 'ne' ? 'माग सम्पादन' : 'Edit Need'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
          </div>
        </div>
      )}

      {/* TAB: My Posts */}
      {tab === 'mine' && (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#261E16]">
              {lang === 'ne' ? `मेरो बिक्रीमा रहेका बाली (${myListings.length})` : `My Crop Listings (${myListings.length})`}
            </h2>
            {myListings.length === 0 ? (
              <p className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-5 text-sm text-[#5A4D40]">
                {lang === 'ne' ? 'तपाईंले अझै कुनै बाली बिक्रीमा राख्नुभएको छैन।' : 'You have not posted any crops yet.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {myListings.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-[#261E16]">{item.cropName}</h3>
                        <p className="text-sm text-[#5A4D40]">
                          {item.quantityKg} kg · रु {item.pricePerKg}/kg · {getDistrictLabel(item.districtId, lang)}
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                          item.status === 'removed'
                            ? 'bg-[#FDECE8] text-[#9C2415]'
                            : item.status === 'sold'
                            ? 'bg-[#E9E2D4] text-[#6E492A]'
                            : 'bg-[#ECF3E8] text-[#184E27]'
                        }`}
                      >
                        {item.status === 'removed'
                          ? lang === 'ne'
                            ? 'हटाइयो'
                            : 'Removed'
                          : item.status === 'sold'
                          ? lang === 'ne'
                            ? 'बिक्री भयो'
                            : 'Sold'
                          : lang === 'ne'
                          ? 'सक्रिय'
                          : 'Active'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.status !== 'removed' && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditListing(item)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#CBBFA6] bg-white px-3 text-xs font-bold"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>{lang === 'ne' ? 'सम्पादन' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleListingSold(item)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#7B5130] px-3 text-xs font-bold text-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              {item.status === 'sold'
                                ? lang === 'ne'
                                  ? 'सक्रिय बनाउनुहोस्'
                                  : 'Mark Active'
                                : lang === 'ne'
                                ? 'बिक्री भयो'
                                : 'Mark Sold'}
                            </span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDeleteListing(item.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E5B8B0] bg-[#FDECE8] px-3 text-xs font-bold text-[#9C2415]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{lang === 'ne' ? 'हटाउनुहोस्' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#261E16]">
              {lang === 'ne' ? `मेरो खरिद मागहरू (${myRequests.length})` : `My Buyer Requests (${myRequests.length})`}
            </h2>
            {myRequests.length === 0 ? (
              <p className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-5 text-sm text-[#5A4D40]">
                {lang === 'ne' ? 'तपाईंले अझै कुनै खरिद माग राख्नुभएको छैन।' : 'You have not posted any buyer requests yet.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {myRequests.map((req) => (
                  <div key={req.id} className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-[#261E16]">{req.cropName}</h3>
                        <p className="text-sm text-[#5A4D40]">
                          {req.neededQtyKg} kg · {getDistrictLabel(req.districtId, lang)}
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                          req.status === 'removed'
                            ? 'bg-[#FDECE8] text-[#9C2415]'
                            : req.status === 'fulfilled'
                            ? 'bg-[#E9E2D4] text-[#6E492A]'
                            : 'bg-[#ECF3E8] text-[#184E27]'
                        }`}
                      >
                        {req.status === 'removed'
                          ? lang === 'ne'
                            ? 'हटाइयो'
                            : 'Removed'
                          : req.status === 'fulfilled'
                          ? lang === 'ne'
                            ? 'पूरा भयो'
                            : 'Fulfilled'
                          : lang === 'ne'
                          ? 'खुला'
                          : 'Open'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {req.status !== 'removed' && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditRequest(req)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#CBBFA6] bg-white px-3 text-xs font-bold"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>{lang === 'ne' ? 'सम्पादन' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleRequestFulfilled(req)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#7B5130] px-3 text-xs font-bold text-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              {req.status === 'fulfilled'
                                ? lang === 'ne'
                                  ? 'फेरि खोल्नुहोस्'
                                  : 'Reopen'
                                : lang === 'ne'
                                ? 'पूरा भयो'
                                : 'Fulfilled'}
                            </span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDeleteRequest(req.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E5B8B0] bg-[#FDECE8] px-3 text-xs font-bold text-[#9C2415]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{lang === 'ne' ? 'हटाउनुहोस्' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: Private 1:1 Chats */}
      {tab === 'chats' && (
        activeChatId ? (
          <MarketChatRoom
            lang={lang}
            chatId={activeChatId}
            initialChat={activeChatObj}
            onBack={() => setActiveChatId(null)}
          />
        ) : (
          <div className="space-y-3">
            {chats.length === 0 ? (
              <div className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-8 text-center text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? 'अहिले कुनै कुराकानी सुरु भएको छैन। कुनै पनि बाली वा खरिद मागबाट "कुराकानी गर्नुहोस्" थिच्नुहोस्।'
                  : 'No chats yet. Tap Chat on any crop listing or buyer request to start.'}
              </div>
            ) : (
              chats.map((c) => {
                const partnerName = c.participant1Id === uid ? c.participant2Name : c.participant1Name;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveChatId(c.id)}
                    className="w-full rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 text-left hover:bg-[#ECF3E8] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#184E27] truncate">{partnerName}</p>
                      <p className="text-xs font-semibold text-[#7B5130] truncate">{c.listingTitle}</p>
                      <p className="mt-1 text-sm text-[#5A4D40] truncate">
                        {c.lastMessageText || (lang === 'ne' ? 'कुराकानी सुरु गर्नुहोस्...' : 'Start chatting...')}
                      </p>
                    </div>
                    <MessageCircle className="h-5 w-5 shrink-0 text-[#216835]" />
                  </button>
                );
              })
            )}
          </div>
        )
      )}

      {/* Create/Edit Listing Modal */}
      {listingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <form
            onSubmit={(e) => void handleSaveListing(e)}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FFFCF4] p-5 space-y-3.5 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#261E16]">
                {editingListing
                  ? lang === 'ne'
                    ? 'बाली पोस्ट सम्पादन'
                    : 'Edit Crop Listing'
                  : lang === 'ne'
                  ? 'बाली बिक्रीमा राख्नुहोस्'
                  : 'Post Crop for Sale'}
              </h3>
              <button
                type="button"
                onClick={() => setListingModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD5C0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'बाली छान्नुहोस्' : 'Select Crop'}
                </label>
                <select
                  value={lCropId}
                  onChange={(e) => setLCropId(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                >
                  {PLANTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name[lang]}
                    </option>
                  ))}
                  <option value="other">{lang === 'ne' ? 'अन्य बाली' : 'Other Crop'}</option>
                </select>
              </div>
              {lCropId === 'other' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                    {lang === 'ne' ? 'बालीको नाम' : 'Crop Name'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={lCropName}
                    onChange={(e) => setLCropName(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'परिमाण (केजी)' : 'Quantity (kg)'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100000"
                  step="any"
                  value={lQty}
                  onChange={(e) => setLQty(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'मूल्य (रु / केजी)' : 'Price (NPR / kg)'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="50000"
                  step="any"
                  value={lPrice}
                  onChange={(e) => setLPrice(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'जिल्ला' : 'District'}
                </label>
                <select
                  value={lDistrict}
                  onChange={(e) => setLDistrict(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                >
                  {NEPAL_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'टिप्ने / तयार मिति' : 'Harvest Date'}
                </label>
                <input
                  type="date"
                  required
                  value={lHarvestDate}
                  onChange={(e) => setLHarvestDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                {lang === 'ne' ? 'बालीको सानो फोटो (ऐच्छिक)' : 'Small Crop Photo (optional)'}
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#216835]/30 bg-[#ECF3E8] px-4 text-sm font-bold text-[#184E27]">
                  <Camera className="h-4 w-4" />
                  <span>{lang === 'ne' ? 'फोटो छान्नुहोस्' : 'Choose Photo'}</span>
                  <input type="file" accept="image/*" onChange={(e) => void handlePhotoUpload(e)} className="hidden" />
                </label>
                {lPhoto && (
                  <div className="flex items-center gap-2">
                    <img src={lPhoto} alt="" className="h-12 w-12 rounded-lg object-cover border border-[#CBBFA6]" />
                    <button type="button" onClick={() => setLPhoto('')} className="text-xs font-bold text-[#9C2415]">
                      {lang === 'ne' ? 'हटाउनुहोस्' : 'Remove'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                {lang === 'ne' ? 'छोटो विवरण (ऐच्छिक)' : 'Short Note (optional)'}
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={lNotes}
                onChange={(e) => setLNotes(e.target.value)}
                placeholder={lang === 'ne' ? 'ताजा, अर्ग्यानिक, ढुवानी बारे...' : 'Freshness, quality, pickup note...'}
                className="w-full rounded-xl border border-[#CBBFA6] bg-white p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={lSaving}
              className="min-h-[48px] w-full rounded-xl bg-[#216835] text-base font-bold text-white disabled:opacity-60"
            >
              {lSaving
                ? lang === 'ne'
                  ? 'सेभ हुँदैछ...'
                  : 'Saving...'
                : editingListing
                ? lang === 'ne'
                  ? 'अपडेट गर्नुहोस्'
                  : 'Save Changes'
                : lang === 'ne'
                ? 'बिक्रीमा राख्नुहोस्'
                : 'Publish Listing'}
            </button>
          </form>
        </div>
      )}

      {/* Create/Edit Buyer Request Modal */}
      {requestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <form
            onSubmit={(e) => void handleSaveRequest(e)}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FFFCF4] p-5 space-y-3.5 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#261E16]">
                {editingRequest
                  ? lang === 'ne'
                    ? 'खरिद माग सम्पादन'
                    : 'Edit Buyer Request'
                  : lang === 'ne'
                  ? 'आवश्यक बाली माग राख्नुहोस्'
                  : 'Post What You Need'}
              </h3>
              <button
                type="button"
                onClick={() => setRequestModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD5C0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'चाहिएको बाली' : 'Crop Needed'}
                </label>
                <select
                  value={rCropId}
                  onChange={(e) => setRCropId(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                >
                  {PLANTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name[lang]}
                    </option>
                  ))}
                  <option value="other">{lang === 'ne' ? 'अन्य बाली' : 'Other Crop'}</option>
                </select>
              </div>
              {rCropId === 'other' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                    {lang === 'ne' ? 'बालीको नाम' : 'Crop Name'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={rCropName}
                    onChange={(e) => setRCropName(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'आवश्यक परिमाण (केजी)' : 'Needed Quantity (kg)'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100000"
                  step="any"
                  value={rQty}
                  onChange={(e) => setRQty(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'लक्षित भाउ (रु/केजी, ऐच्छिक)' : 'Target Price (NPR/kg, optional)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="50000"
                  step="any"
                  value={rTargetPrice}
                  onChange={(e) => setRTargetPrice(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'जिल्ला' : 'District'}
                </label>
                <select
                  value={rDistrict}
                  onChange={(e) => setRDistrict(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                >
                  {NEPAL_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                  {lang === 'ne' ? 'चाहिने मिति' : 'Needed By Date'}
                </label>
                <input
                  type="date"
                  required
                  value={rDate}
                  onChange={(e) => setRDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4A3E31]">
                {lang === 'ne' ? 'छोटो विवरण (ऐच्छिक)' : 'Notes (optional)'}
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={rNotes}
                onChange={(e) => setRNotes(e.target.value)}
                className="w-full rounded-xl border border-[#CBBFA6] bg-white p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={rSaving}
              className="min-h-[48px] w-full rounded-xl bg-[#7B5130] text-base font-bold text-white disabled:opacity-60"
            >
              {rSaving
                ? lang === 'ne'
                  ? 'सेभ हुँदैछ...'
                  : 'Saving...'
                : editingRequest
                ? lang === 'ne'
                  ? 'अपडेट गर्नुहोस्'
                  : 'Save Changes'
                : lang === 'ne'
                ? 'खरिद माग राख्नुहोस्'
                : 'Publish Request'}
            </button>
          </form>
        </div>
      )}

      {/* Profile Edit Modal */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => void handleSaveProfileEdit(e)}
            className="w-full max-w-sm rounded-2xl bg-[#FFFCF4] p-5 space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#261E16]">
                {lang === 'ne' ? 'मेरो प्रोफाइल' : 'Edit Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCD5C0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
            />
            <select
              value={pRole}
              onChange={(e) => setPRole(e.target.value as UserRole)}
              className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
            >
              <option value="farmer">{lang === 'ne' ? 'किसान' : 'Farmer'}</option>
              <option value="buyer">{lang === 'ne' ? 'खरिदकर्ता' : 'Buyer'}</option>
            </select>
            <select
              value={pDistrict}
              onChange={(e) => setPDistrict(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
            >
              {NEPAL_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[lang]}
                </option>
              ))}
            </select>
            <input
              type="tel"
              maxLength={20}
              value={pPhone}
              onChange={(e) => setPPhone(e.target.value)}
              placeholder={lang === 'ne' ? 'फोन नम्बर (निजी राखिनेछ)' : 'Phone (kept private)'}
              className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-3 text-sm"
            />
            <button
              type="submit"
              disabled={pSaving}
              className="min-h-[46px] w-full rounded-xl bg-[#216835] text-sm font-bold text-white disabled:opacity-60"
            >
              {pSaving ? (lang === 'ne' ? 'सेभ हुँदैछ...' : 'Saving...') : lang === 'ne' ? 'सेभ गर्नुहोस्' : 'Save'}
            </button>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => void handleSubmitReport(e)}
            className="w-full max-w-sm rounded-2xl bg-[#FFFCF4] p-5 space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#9C2415]">
                {lang === 'ne' ? 'उजुरी दर्ता गर्नुहोस्' : 'Submit Report'}
              </h3>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCD5C0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[#5A4D40]">{reportTarget.label}</p>
            <textarea
              required
              minLength={3}
              maxLength={300}
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder={lang === 'ne' ? 'उजुरीको कारण लेख्नुहोस्...' : 'Why are you reporting this?'}
              className="w-full rounded-xl border border-[#CBBFA6] bg-white p-3 text-sm"
            />
            <button
              type="submit"
              disabled={reportSubmitting}
              className="min-h-[44px] w-full rounded-xl bg-[#9C2415] text-sm font-bold text-white disabled:opacity-60"
            >
              {lang === 'ne' ? 'उजुरी पठाउनुहोस्' : 'Send Report'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
