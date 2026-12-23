import React, { useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Check,
  Flag,
  Lock,
  Phone,
  PhoneOff,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Lang } from '../data/farmData';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { MarketChatMessage, PrivateChat } from '../utils/types';

interface MarketChatRoomProps {
  lang: Lang;
  chatId: string;
  initialChat?: PrivateChat;
  onBack: () => void;
}

export const MarketChatRoom: React.FC<MarketChatRoomProps> = ({
  lang,
  chatId,
  initialChat,
  onBack,
}) => {
  const { firebaseUser, privateInfo, blockedIds, blockUser, unblockUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [chat, setChat] = useState<PrivateChat | null>(initialChat || null);
  const [messages, setMessages] = useState<MarketChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Mutual-consent phone sharing
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState(privateInfo?.phone || '');
  const [mySharedPhoneExists, setMySharedPhoneExists] = useState(false);
  const [partnerPhone, setPartnerPhone] = useState<string | null>(null);
  const [togglingPhone, setTogglingPhone] = useState(false);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [reporting, setReporting] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPhoneInput((prev) => prev || privateInfo?.phone || '');
  }, [privateInfo?.phone]);

  useEffect(() => {
    if (!chatId || !uid) return;
    const unsubChat = onSnapshot(
      doc(db, 'chats', chatId),
      (snap) => {
        if (snap.exists()) {
          setChat({ id: snap.id, ...(snap.data() as Omit<PrivateChat, 'id'>) });
        }
      },
      (err) => {
        console.error('Chat snapshot error:', err);
        setErrorMsg(
          lang === 'ne'
            ? 'यो च्याट लोड गर्न सकिएन वा तपाईंलाई अनुमति छैन।'
            : 'Could not load this chat.'
        );
      }
    );

    const msgsQuery = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const unsubMsgs = onSnapshot(
      msgsQuery,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MarketChatMessage, 'id'>),
          }))
        );
      },
      (err) => {
        console.error('Messages snapshot error:', err);
      }
    );

    return () => {
      unsubChat();
      unsubMsgs();
    };
  }, [chatId, uid, lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const isP1 = chat ? chat.participant1Id === uid : false;
  const partnerUid = chat ? (isP1 ? chat.participant2Id : chat.participant1Id) : '';
  const partnerName = chat ? (isP1 ? chat.participant2Name : chat.participant1Name) : '';
  const myConsent = chat ? (isP1 ? chat.phoneConsent1 : chat.phoneConsent2) : false;
  const partnerConsent = chat ? (isP1 ? chat.phoneConsent2 : chat.phoneConsent1) : false;
  const bothConsented = myConsent && partnerConsent;
  const isBlocked = Boolean(partnerUid && blockedIds.includes(partnerUid));

  // Track if user's own phoneShare doc exists
  useEffect(() => {
    if (!chatId || !uid) return;
    let active = true;
    void getDoc(doc(db, 'chats', chatId, 'phoneShares', uid))
      .then((snap) => {
        if (!active) return;
        setMySharedPhoneExists(snap.exists());
        if (snap.exists()) {
          const data = snap.data() as { phone?: string };
          if (data.phone) setPhoneInput(data.phone);
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [chatId, uid]);

  // Fetch partner's phone ONLY when both participants consented
  useEffect(() => {
    if (!chatId || !partnerUid || !bothConsented) {
      setPartnerPhone(null);
      return;
    }
    let active = true;
    void getDoc(doc(db, 'chats', chatId, 'phoneShares', partnerUid))
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          setPartnerPhone((snap.data() as { phone?: string }).phone || null);
        } else {
          setPartnerPhone(null);
        }
      })
      .catch(() => {
        if (active) setPartnerPhone(null);
      });
    return () => {
      active = false;
    };
  }, [chatId, partnerUid, bothConsented]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || !uid || !chat || sending || isBlocked) return;
    if (text.length > 1000) {
      setErrorMsg(lang === 'ne' ? 'सन्देश १००० अक्षरभन्दा छोटो लेख्नुहोस्।' : 'Message must be under 1000 characters.');
      return;
    }
    setErrorMsg(null);
    setSending(true);
    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        senderId: uid,
        text,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'chats', chatId), {
        lastMessageText: text.slice(0, 300),
        lastSenderId: uid,
        updatedAt: serverTimestamp(),
      });
      setDraft('');
    } catch (err) {
      console.error('Send message failed:', err);
      setErrorMsg(lang === 'ne' ? 'सन्देश पठाउन सकिएन। फेरि प्रयास गर्नुहोस्।' : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleSharePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chat || !uid) return;
    const cleanPhone = phoneInput.trim().slice(0, 20);
    if (cleanPhone.length < 7) {
      setErrorMsg(lang === 'ne' ? 'कम्तीमा ७ अङ्कको फोन नम्बर लेख्नुहोस्।' : 'Enter a valid phone number (7+ digits).');
      return;
    }
    setErrorMsg(null);
    setTogglingPhone(true);
    try {
      const shareRef = doc(db, 'chats', chatId, 'phoneShares', uid);
      if (mySharedPhoneExists) {
        await updateDoc(shareRef, {
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(shareRef, {
          ownerUid: uid,
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
        setMySharedPhoneExists(true);
      }

      const consentField = isP1 ? 'phoneConsent1' : 'phoneConsent2';
      await updateDoc(doc(db, 'chats', chatId), {
        [consentField]: true,
        updatedAt: serverTimestamp(),
      });
      setPhoneModalOpen(false);
    } catch (err) {
      console.error('Phone share failed:', err);
      setErrorMsg(lang === 'ne' ? 'नम्बर साझा गर्न सकिएन।' : 'Could not share phone number.');
    } finally {
      setTogglingPhone(false);
    }
  };

  const handleHidePhone = async () => {
    if (!chat || !uid) return;
    setErrorMsg(null);
    setTogglingPhone(true);
    try {
      const consentField = isP1 ? 'phoneConsent1' : 'phoneConsent2';
      await updateDoc(doc(db, 'chats', chatId), {
        [consentField]: false,
        updatedAt: serverTimestamp(),
      });
      if (mySharedPhoneExists) {
        await deleteDoc(doc(db, 'chats', chatId, 'phoneShares', uid));
        setMySharedPhoneExists(false);
      }
      setPartnerPhone(null);
    } catch (err) {
      console.error('Phone revoke failed:', err);
      setErrorMsg(lang === 'ne' ? 'नम्बर हटाउन सकिएन।' : 'Could not hide phone number.');
    } finally {
      setTogglingPhone(false);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerUid || !uid) return;
    const reason = reportReason.trim();
    if (reason.length < 3) return;
    setReporting(true);
    try {
      await addDoc(collection(db, 'reports'), {
        reporterId: uid,
        targetType: 'user',
        targetId: partnerUid,
        targetOwnerId: partnerUid,
        targetLabel: `${partnerName || 'User'} (${chat?.listingTitle || 'Chat'})`.slice(0, 120),
        reason: reason.slice(0, 300),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReportSent(true);
      setReportReason('');
      setTimeout(() => {
        setReportOpen(false);
        setReportSent(false);
      }, 1500);
    } catch (err) {
      console.error('Report failed:', err);
      setErrorMsg(lang === 'ne' ? 'उजुरी पठाउन सकिएन।' : 'Could not submit report.');
    } finally {
      setReporting(false);
    }
  };

  const handleToggleBlock = async () => {
    if (!partnerUid) return;
    try {
      if (isBlocked) {
        await unblockUser(partnerUid);
      } else {
        await blockUser(partnerUid);
      }
    } catch (err) {
      console.error('Block toggle failed:', err);
      setErrorMsg(lang === 'ne' ? 'ब्लक स्थिति बदल्न सकिएन।' : 'Could not update block status.');
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#CBBFA6] bg-[#FFFCF4] flex flex-col min-h-[70vh] max-h-[80vh]">
      {/* Chat Header */}
      <div className="border-b border-[#DCD5C0] bg-[#ECF3E8] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#CBBFA6] bg-white text-[#261E16]"
            aria-label={lang === 'ne' ? 'फर्कनुहोस्' : 'Back'}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-[#184E27]">
              {partnerName || (lang === 'ne' ? 'कुराकानी' : 'Conversation')}
            </h3>
            <p className="truncate text-xs text-[#5A4D40]">
              {chat?.listingTitle || ''} ·{' '}
              <span className="inline-flex items-center gap-0.5">
                <Lock className="h-3 w-3 inline" />
                {lang === 'ne' ? 'निजी कुराकानी' : 'Private chat'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {myConsent ? (
            <button
              type="button"
              disabled={togglingPhone}
              onClick={() => void handleHidePhone()}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#7B5130]/30 bg-white px-2.5 text-xs font-bold text-[#7B5130]"
            >
              <PhoneOff className="h-3.5 w-3.5" />
              <span>{lang === 'ne' ? 'नम्बर लुकाउनुहोस्' : 'Hide Phone'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={togglingPhone || isBlocked}
              onClick={() => setPhoneModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#216835]/30 bg-white px-2.5 text-xs font-bold text-[#184E27]"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{lang === 'ne' ? 'नम्बर साझा' : 'Share Phone'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleToggleBlock()}
            className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
              isBlocked
                ? 'border-[#216835]/40 bg-[#ECF3E8] text-[#184E27]'
                : 'border-[#DCD5C0] bg-white text-[#5A4D40]'
            }`}
            title={isBlocked ? (lang === 'ne' ? 'अन्ब्लक' : 'Unblock') : lang === 'ne' ? 'ब्लक' : 'Block'}
          >
            <Ban className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {isBlocked ? (lang === 'ne' ? 'अन्ब्लक' : 'Unblock') : lang === 'ne' ? 'ब्लक' : 'Block'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E5B8B0] bg-[#FDECE8] px-2.5 text-xs font-bold text-[#9C2415]"
            title={lang === 'ne' ? 'उजुरी' : 'Report'}
          >
            <Flag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'ne' ? 'उजुरी' : 'Report'}</span>
          </button>
        </div>
      </div>

      {/* Mandatory Safety Warning */}
      <div className="border-b border-[#E5C9A8] bg-[#FFF7EA] px-4 py-2 text-xs font-bold text-[#7A3F12] flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#9A5114]" />
        <span>
          {lang === 'ne'
            ? 'सामान नहेरी अग्रिम पैसा नपठाउनुहोस्। एपभित्र कुनै भुक्तानी हुँदैन।'
            : 'Do not send advance money before inspecting goods. No payments happen inside this app.'}
        </span>
      </div>

      {/* Mutual-Consent Phone Status Strip */}
      <div className="border-b border-[#EAE3D2] bg-[#FAF6EB] px-4 py-2 text-xs text-[#4A3E31] flex flex-wrap items-center justify-between gap-2">
        {bothConsented ? (
          <div className="flex items-center gap-2 font-bold text-[#184E27]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>
              {lang === 'ne'
                ? `${partnerName} को फोन नम्बर: ${partnerPhone || 'अहिले राखिएको छैन'}`
                : `${partnerName}'s phone: ${partnerPhone || 'not provided'}`}
            </span>
          </div>
        ) : (
          <span>
            {myConsent && !partnerConsent
              ? lang === 'ne'
                ? 'तपाईंले फोन नम्बर दिन सहमत हुनुभयो। अर्को पक्षले पनि सहमति दिएपछि मात्र दुवैको नम्बर देखिनेछ।'
                : 'You agreed to share your phone. Both numbers stay hidden until the other person agrees too.'
              : !myConsent && partnerConsent
              ? lang === 'ne'
                ? `${partnerName} फोन नम्बर साझा गर्न सहमत हुनुहुन्छ। तपाईंले पनि "नम्बर साझा" थिचे दुवैले देख्न सक्नुहुन्छ।`
                : `${partnerName} agreed to share their phone. Tap Share Phone if you want to exchange numbers.`
              : lang === 'ne'
              ? 'दुवै जनाको सहमति बिना फोन नम्बर कसैलाई देखिँदैन।'
              : 'Phone numbers remain hidden unless both people agree to share.'}
          </span>
        )}
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5 bg-[#F6F3E8]/60">
        {messages.length === 0 && (
          <div className="mx-auto max-w-sm rounded-2xl border border-[#DCD5C0] bg-white p-4 text-center text-sm text-[#5A4D40]">
            {lang === 'ne'
              ? 'बालीको गुणस्तर, मात्रा, समय वा भाउबारे सिधै यहाँ कुराकानी गर्नुहोस्। यो च्याट दुवै जनाबीच मात्र निजी हुन्छ।'
              : 'Discuss quality, quantity, harvest timing, or price directly here. This chat is private between the two of you.'}
          </div>
        )}

        {messages.map((m) => {
          const mine = m.senderId === uid;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  mine
                    ? 'bg-[#216835] text-white rounded-br-sm'
                    : 'bg-white border border-[#DCD5C0] text-[#261E16] rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {errorMsg && (
        <div className="border-t border-[#E5B8B0] bg-[#FDECE8] px-4 py-2 text-xs font-semibold text-[#9C2415]">
          {errorMsg}
        </div>
      )}

      {/* Composer */}
      {isBlocked ? (
        <div className="border-t border-[#DCD5C0] bg-[#F2ECE0] p-3.5 text-center text-sm font-semibold text-[#5A4D40]">
          {lang === 'ne'
            ? 'तपाईंले यो प्रयोगकर्तालाई ब्लक गर्नुभएको छ। सन्देश पठाउन अन्ब्लक गर्नुहोस्।'
            : 'You blocked this user. Unblock them to continue chatting.'}
        </div>
      ) : (
        <form onSubmit={(e) => void handleSend(e)} className="border-t border-[#DCD5C0] bg-[#FFFCF4] p-3 flex items-center gap-2">
          <input
            type="text"
            value={draft}
            maxLength={1000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder={lang === 'ne' ? 'सन्देश लेख्नुहोस्...' : 'Type your message...'}
            className="min-h-[46px] flex-1 rounded-xl border border-[#CBBFA6] bg-white px-4 text-sm text-[#261E16] focus:border-[#216835] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl bg-[#216835] px-4 text-sm font-bold text-white hover:bg-[#184E27] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{lang === 'ne' ? 'पठाउनुहोस्' : 'Send'}</span>
          </button>
        </form>
      )}

      {/* Share Phone Modal */}
      {phoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => void handleSharePhone(e)}
            className="w-full max-w-sm rounded-2xl border border-[#CBBFA6] bg-[#FFFCF4] p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-bold text-[#261E16]">
                {lang === 'ne' ? 'फोन नम्बर साझा सहमति' : 'Consent to Share Phone'}
              </h4>
              <button
                type="button"
                onClick={() => setPhoneModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCD5C0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#5A4D40]">
              {lang === 'ne'
                ? `अर्को पक्ष (${partnerName}) ले पनि सहमति दिएपछि मात्र तपाईंको नम्बर देखिनेछ।`
                : `Your number will only become visible after ${partnerName} also agrees.`}
            </p>
            <input
              type="tel"
              required
              minLength={7}
              maxLength={20}
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder={lang === 'ne' ? 'फोन नम्बर लेख्नुहोस्' : 'Enter phone number'}
              className="min-h-[46px] w-full rounded-xl border border-[#CBBFA6] bg-white px-4 text-sm"
            />
            <button
              type="submit"
              disabled={togglingPhone}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#216835] text-sm font-bold text-white disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              <span>{lang === 'ne' ? 'साझा गर्न सहमत छु' : 'Agree & Share'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => void handleSubmitReport(e)}
            className="w-full max-w-sm rounded-2xl border border-[#CBBFA6] bg-[#FFFCF4] p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-bold text-[#9C2415]">
                {lang === 'ne' ? 'प्रयोगकर्ता उजुरी' : 'Report User'}
              </h4>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCD5C0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {reportSent ? (
              <p className="rounded-xl bg-[#ECF3E8] p-3 text-sm font-bold text-[#184E27] text-center">
                {lang === 'ne' ? 'उजुरी दर्ता भयो। धन्यवाद।' : 'Report submitted. Thank you.'}
              </p>
            ) : (
              <>
                <p className="text-xs text-[#5A4D40]">
                  {lang === 'ne'
                    ? 'व्यवस्थापकले निजी च्याट पढ्न सक्दैनन्। समस्याको छोटो कारण यहाँ लेख्नुहोस्।'
                    : 'Admins cannot read private chats. Briefly describe the issue below.'}
                </p>
                <textarea
                  required
                  minLength={3}
                  maxLength={300}
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={lang === 'ne' ? 'उजुरीको कारण लेख्नुहोस्...' : 'Describe the problem...'}
                  className="w-full rounded-xl border border-[#CBBFA6] bg-white p-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={reporting}
                  className="min-h-[44px] w-full rounded-xl bg-[#9C2415] text-sm font-bold text-white disabled:opacity-60"
                >
                  {lang === 'ne' ? 'उजुरी पठाउनुहोस्' : 'Submit Report'}
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
