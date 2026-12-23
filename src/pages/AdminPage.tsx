import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { CheckCircle2, Database, Lock, ShieldAlert, Trash2, XCircle } from 'lucide-react';
import { Lang, NEPAL_DISTRICTS } from '../data/farmData';
import { DEMO_LISTINGS_SEED, DEMO_REQUESTS_SEED } from '../data/marketDemo';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { BuyerRequest, MarketListing, ModerationReport } from '../utils/types';
import { AuthGate } from '../components/AuthGate';
import { ClipboardClasp } from '../components/ClinicIcons';

interface AdminPageProps {
  lang: Lang;
}

export const AdminPage: React.FC<AdminPageProps> = ({ lang }) => {
  return (
    <AuthGate lang={lang}>
      <AdminContent lang={lang} />
    </AuthGate>
  );
};

const AdminContent: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { isAdmin, firebaseUser } = useAuth();
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [requests, setRequests] = useState<BuyerRequest[]>([]);
  const [tab, setTab] = useState<'reports' | 'listings' | 'requests'>('reports');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;

    const unsubReports = onSnapshot(
      query(collection(db, 'reports'), limit(100)),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ModerationReport, 'id'>),
        }));
        rows.sort((a, b) => {
          if (a.status === 'open' && b.status !== 'open') return -1;
          if (a.status !== 'open' && b.status === 'open') return 1;
          return 0;
        });
        setReports(rows);
      },
      (err) => {
        console.error('Admin reports error:', err);
        setErrorMsg(lang === 'ne' ? 'उजुरीहरू लोड गर्न सकिएन।' : 'Could not load reports.');
      }
    );

    const unsubListings = onSnapshot(
      query(collection(db, 'listings'), limit(100)),
      (snap) => {
        setListings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MarketListing, 'id'>) }))
        );
      },
      (err) => {
        console.error('Admin listings error:', err);
        setErrorMsg(lang === 'ne' ? 'पोस्टहरू लोड गर्न सकिएन।' : 'Could not load listings.');
      }
    );

    const unsubRequests = onSnapshot(
      query(collection(db, 'buyerRequests'), limit(100)),
      (snap) => {
        setRequests(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BuyerRequest, 'id'>) }))
        );
      },
      (err) => {
        console.error('Admin requests error:', err);
        setErrorMsg(lang === 'ne' ? 'मागहरू लोड गर्न सकिएन।' : 'Could not load requests.');
      }
    );

    return () => {
      unsubReports();
      unsubListings();
      unsubRequests();
    };
  }, [isAdmin, lang]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E5B8B0] bg-[#FDECE8] p-6 text-center space-y-2">
        <ShieldAlert className="h-8 w-8 mx-auto text-[#9C2415]" />
        <h2 className="text-lg font-bold text-[#9C2415]">
          {lang === 'ne' ? 'व्यवस्थापक अनुमति छैन' : 'Admin Access Required'}
        </h2>
        <p className="text-sm text-[#7A2318]">
          {lang === 'ne'
            ? 'यो पाना मुख्य व्यवस्थापक खाताका लागि मात्र सुरक्षित छ।'
            : 'This page is restricted to the administrator account only.'}
        </p>
      </div>
    );
  }

  const showNotice = (msg: string) => {
    setErrorMsg(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleSeedDemo = async () => {
    const uid = firebaseUser?.uid;
    if (!uid || seeding) return;
    setSeeding(true);
    setErrorMsg(null);
    try {
      let added = 0;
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
        added += 1;
      }
      for (const req of DEMO_REQUESTS_SEED) {
        if (requests.some((r) => r.id === req.id)) continue;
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
        added += 1;
      }
      showNotice(
        added > 0
          ? lang === 'ne'
            ? `${added} वटा "नमुना" पोस्ट डेटाबेसमा थपियो।`
            : `Added ${added} "नमुना" demo posts to Firestore.`
          : lang === 'ne'
          ? '"नमुना" पोस्टहरू पहिले नै डेटाबेसमा छन्।'
          : 'Demo posts are already in Firestore.'
      );
    } catch (err) {
      console.error('Seed demo failed:', err);
      setErrorMsg(
        lang === 'ne'
          ? 'नमुना पोस्ट थप्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।'
          : 'Could not add demo posts. Please try again.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const updateReportStatus = async (reportId: string, status: 'resolved' | 'dismissed') => {
    try {
      await updateDoc(doc(db, 'reports', reportId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showNotice(lang === 'ne' ? 'उजुरी स्थिति अपडेट भयो।' : 'Report updated.');
    } catch (err) {
      console.error('Update report failed:', err);
      setErrorMsg(lang === 'ne' ? 'उजुरी अपडेट गर्न सकिएन।' : 'Could not update report.');
    }
  };

  const removeListing = async (id: string) => {
    try {
      await updateDoc(doc(db, 'listings', id), {
        status: 'removed',
        updatedAt: serverTimestamp(),
      });
      showNotice(lang === 'ne' ? 'पोस्ट हटाइयो।' : 'Listing removed.');
    } catch (err) {
      console.error('Remove listing failed:', err);
      setErrorMsg(lang === 'ne' ? 'पोस्ट हटाउन सकिएन।' : 'Could not remove listing.');
    }
  };

  const restoreListing = async (id: string) => {
    try {
      await updateDoc(doc(db, 'listings', id), {
        status: 'active',
        updatedAt: serverTimestamp(),
      });
      showNotice(lang === 'ne' ? 'पोस्ट फेरि सक्रिय भयो।' : 'Listing restored.');
    } catch (err) {
      console.error('Restore listing failed:', err);
      setErrorMsg(lang === 'ne' ? 'पोस्ट पुनर्स्थापना गर्न सकिएन।' : 'Could not restore listing.');
    }
  };

  const removeRequest = async (id: string) => {
    try {
      await updateDoc(doc(db, 'buyerRequests', id), {
        status: 'removed',
        updatedAt: serverTimestamp(),
      });
      showNotice(lang === 'ne' ? 'खरिद माग हटाइयो।' : 'Request removed.');
    } catch (err) {
      console.error('Remove request failed:', err);
      setErrorMsg(lang === 'ne' ? 'माग हटाउन सकिएन।' : 'Could not remove request.');
    }
  };

  const getDistrict = (id: string) =>
    NEPAL_DISTRICTS.find((d) => d.id === id)?.name[lang] || id;

  const openReportsCount = reports.filter((r) => r.status === 'open').length;
  const demoMissing =
    DEMO_LISTINGS_SEED.some((item) => !listings.some((l) => l.id === item.id)) ||
    DEMO_REQUESTS_SEED.some((req) => !requests.some((r) => r.id === req.id));

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl clinic-slip">
        <ClipboardClasp title={lang === 'ne' ? 'व्यवस्थापक नियन्त्रण पाटी' : 'Admin Moderation Desk'} />
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#261E16]">
              {lang === 'ne' ? 'उजुरी र बजार व्यवस्थापन' : 'Reports & Market Moderation'}
            </h1>
            <p className="text-xs text-[#5A4D40] flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#216835]" />
              <span>
                {lang === 'ne'
                  ? 'गोपनीयता नियम: व्यवस्थापकले पनि प्रयोगकर्ताहरूका निजी च्याट वा फोन नम्बर पढ्न सक्दैनन्।'
                  : 'Privacy enforced: admins cannot read private 1:1 chats or private phone numbers.'}
              </span>
            </p>
          </div>
          {demoMissing && (
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeedDemo()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white hover:bg-[#184E27] disabled:opacity-60"
            >
              <Database className="h-4 w-4" />
              <span>
                {seeding
                  ? lang === 'ne'
                    ? 'थपिँदैछ...'
                    : 'Adding...'
                  : lang === 'ne'
                  ? '"नमुना" पोस्टहरू डेटाबेसमा थप्नुहोस्'
                  : 'Seed "नमुना" Demo Posts'}
              </span>
            </button>
          )}
        </div>
      </section>

      {notice && (
        <div className="rounded-xl bg-[#ECF3E8] border border-[#B8D8BC] px-4 py-2 text-sm font-bold text-[#184E27]">
          {notice}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-[#FDECE8] border border-[#E5B8B0] px-4 py-2 text-sm font-bold text-[#9C2415]">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('reports')}
          className={`min-h-[42px] rounded-xl border px-4 text-sm font-bold ${
            tab === 'reports' ? 'bg-[#9C2415] text-white border-[#9C2415]' : 'bg-white border-[#DCD5C0]'
          }`}
        >
          {lang === 'ne' ? `उजुरीहरू (${openReportsCount} खुला)` : `Reports (${openReportsCount} open)`}
        </button>
        <button
          type="button"
          onClick={() => setTab('listings')}
          className={`min-h-[42px] rounded-xl border px-4 text-sm font-bold ${
            tab === 'listings' ? 'bg-[#216835] text-white border-[#216835]' : 'bg-white border-[#DCD5C0]'
          }`}
        >
          {lang === 'ne' ? `बिक्री पोस्ट (${listings.length})` : `Listings (${listings.length})`}
        </button>
        <button
          type="button"
          onClick={() => setTab('requests')}
          className={`min-h-[42px] rounded-xl border px-4 text-sm font-bold ${
            tab === 'requests' ? 'bg-[#7B5130] text-white border-[#7B5130]' : 'bg-white border-[#DCD5C0]'
          }`}
        >
          {lang === 'ne' ? `खरिद माग (${requests.length})` : `Buyer Requests (${requests.length})`}
        </button>
      </div>

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 && (
            <p className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-6 text-center text-sm text-[#5A4D40]">
              {lang === 'ne' ? 'अहिले कुनै उजुरी छैन।' : 'No reports yet.'}
            </p>
          )}
          {reports.map((r) => (
            <div key={r.id} className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#7B5130] uppercase">{r.targetType}</p>
                  <h3 className="text-base font-bold text-[#261E16]">{r.targetLabel}</h3>
                  <p className="mt-1 text-sm text-[#4A3E31]">{r.reason}</p>
                </div>
                <span
                  className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                    r.status === 'open'
                      ? 'bg-[#FDECE8] text-[#9C2415]'
                      : r.status === 'resolved'
                      ? 'bg-[#ECF3E8] text-[#184E27]'
                      : 'bg-[#E9E2D4] text-[#5A4D40]'
                  }`}
                >
                  {r.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {r.targetType === 'listing' && (
                  <button
                    type="button"
                    onClick={() => void removeListing(r.targetId)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#9C2415] px-3 text-xs font-bold text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{lang === 'ne' ? 'पोस्ट हटाउनुहोस्' : 'Remove Listing'}</span>
                  </button>
                )}
                {r.targetType === 'buyerRequest' && (
                  <button
                    type="button"
                    onClick={() => void removeRequest(r.targetId)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#9C2415] px-3 text-xs font-bold text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{lang === 'ne' ? 'माग हटाउनुहोस्' : 'Remove Request'}</span>
                  </button>
                )}
                {r.status === 'open' && (
                  <>
                    <button
                      type="button"
                      onClick={() => void updateReportStatus(r.id, 'resolved')}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#216835] px-3 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{lang === 'ne' ? 'समाधान भयो' : 'Resolve'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateReportStatus(r.id, 'dismissed')}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#CBBFA6] bg-white px-3 text-xs font-bold"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{lang === 'ne' ? 'खारेज' : 'Dismiss'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'listings' && (
        <div className="space-y-2.5">
          {listings.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#261E16]">
                  {item.cropName} — रु {item.pricePerKg}/kg ({item.quantityKg} kg)
                </p>
                <p className="text-xs text-[#5A4D40]">
                  {item.ownerName} · {getDistrict(item.districtId)} · status: <strong>{item.status}</strong>
                </p>
              </div>
              {item.status === 'removed' ? (
                <button
                  type="button"
                  onClick={() => void restoreListing(item.id)}
                  className="min-h-[38px] rounded-lg bg-[#216835] px-3 text-xs font-bold text-white"
                >
                  {lang === 'ne' ? 'पुनर्स्थापना' : 'Restore'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void removeListing(item.id)}
                  className="min-h-[38px] rounded-lg bg-[#9C2415] px-3 text-xs font-bold text-white"
                >
                  {lang === 'ne' ? 'हटाउनुहोस्' : 'Remove'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'requests' && (
        <div className="space-y-2.5">
          {requests.map((req) => (
            <div key={req.id} className="rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#261E16]">
                  {req.cropName} ({req.neededQtyKg} kg)
                </p>
                <p className="text-xs text-[#5A4D40]">
                  {req.ownerName} · {getDistrict(req.districtId)} · status: <strong>{req.status}</strong>
                </p>
              </div>
              {req.status !== 'removed' && (
                <button
                  type="button"
                  onClick={() => void removeRequest(req.id)}
                  className="min-h-[38px] rounded-lg bg-[#9C2415] px-3 text-xs font-bold text-white"
                >
                  {lang === 'ne' ? 'हटाउनुहोस्' : 'Remove'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
