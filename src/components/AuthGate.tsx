import React, { useState } from 'react';
import { Check, LogOut, ShieldCheck, ShoppingBag, Sprout, Store, UserCheck } from 'lucide-react';
import { Lang, NEPAL_DISTRICTS } from '../data/farmData';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../utils/types';
import { ClipboardClasp } from './ClinicIcons';

interface AuthGateProps {
  lang: Lang;
  children: React.ReactNode;
}

export const AuthGate: React.FC<AuthGateProps> = ({ lang, children }) => {
  const {
    authReady,
    firebaseUser,
    profile,
    needsOnboarding,
    authError,
    signingIn,
    signInWithGoogle,
    logout,
    saveProfile,
  } = useAuth();

  const [name, setName] = useState(firebaseUser?.displayName?.slice(0, 60) || '');
  const [role, setRole] = useState<UserRole>('farmer');
  const [districtId, setDistrictId] = useState('kathmandu');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#DCD5C0] bg-[#FFFCF4] p-8 text-center">
        <p className="text-base font-semibold text-[#5A4D40]">
          {lang === 'ne' ? 'खाता जाँच हुँदैछ...' : 'Checking your account...'}
        </p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-lg overflow-hidden rounded-2xl clinic-slip">
        <ClipboardClasp title={lang === 'ne' ? 'किसान बजार प्रवेश' : 'Farmer Market Sign In'} />
        <div className="p-6 space-y-5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECF3E8] text-[#216835]">
            <Store className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#261E16]">
              {lang === 'ne' ? 'किसान बजार र निजी सन्देश' : 'Kisan Bazar & Private Chat'}
            </h2>
            <p className="text-sm leading-relaxed text-[#5A4D40]">
              {lang === 'ne'
                ? 'बिरुवा जाँच, बिरुवा जानकारी र घरेलु विषादी लगइन बिना नै चल्छ। बजारमा बाली राख्न, किन्न र कुराकानी गर्न मात्र Google खाताबाट लगइन गर्नुहोस्।'
                : 'Plant check-up, guides, and recipes work without login. Sign in with Google only to post, buy, and chat in the marketplace.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5C9A8] bg-[#FFF7EA] p-3.5 text-left text-xs font-semibold text-[#7A3F12] flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#9A5114]" />
            <span>
              {lang === 'ne'
                ? 'सामान नहेरी अग्रिम पैसा नपठाउनुहोस्। एपभित्र कुनै भुक्तानी हुँदैन र तपाईंको फोन नम्बर दुवैको सहमति बिना कसैलाई देखिँदैन।'
                : 'Never send advance money without inspecting goods. No in-app payments, and phone numbers stay hidden until both agree.'}
            </span>
          </div>

          {authError && (
            <p className="rounded-xl border border-[#E5B8B0] bg-[#FDECE8] px-4 py-2.5 text-sm font-semibold text-[#9C2415]">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInWithGoogle()}
            className="min-h-[52px] w-full rounded-xl bg-[#216835] px-5 text-base font-bold text-white hover:bg-[#184E27] disabled:opacity-60 flex items-center justify-center gap-2.5"
          >
            <UserCheck className="h-5 w-5" />
            <span>
              {signingIn
                ? lang === 'ne'
                  ? 'लगइन हुँदैछ...'
                  : 'Signing in...'
                : lang === 'ne'
                ? 'Google बाट लगइन गर्नुहोस्'
                : 'Sign in with Google'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (needsOnboarding || !profile) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);
      const effectiveName = (name || firebaseUser.displayName || '').trim();
      if (effectiveName.length < 2) {
        setFormError(lang === 'ne' ? 'कृपया कम्तीमा २ अक्षरको नाम लेख्नुहोस्।' : 'Please enter your name (at least 2 characters).');
        return;
      }
      const cleanPhone = phone.trim();
      if (cleanPhone && cleanPhone.length < 7) {
        setFormError(lang === 'ne' ? 'कृपया सही फोन नम्बर लेख्नुहोस् वा खाली छोड्नुहोस्।' : 'Enter a valid phone number or leave blank.');
        return;
      }
      setSaving(true);
      try {
        await saveProfile({
          name: effectiveName,
          role,
          districtId,
          phone: cleanPhone,
        });
      } catch {
        setFormError(lang === 'ne' ? 'प्रोफाइल सेभ गर्न सकिएन। फेरि प्रयास गर्नुहोस्।' : 'Could not save profile. Please try again.');
      } finally {
        setSaving(false);
      }
    };

    return (
      <div className="mx-auto max-w-lg overflow-hidden rounded-2xl clinic-slip">
        <ClipboardClasp title={lang === 'ne' ? 'पहिलो पटकको परिचय' : 'Complete Your Profile'} />
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#261E16]">
                {lang === 'ne' ? 'तपाईंको सामान्य विवरण' : 'Your Basic Details'}
              </h2>
              <p className="mt-1 text-sm text-[#5A4D40]">
                {lang === 'ne'
                  ? 'बजारमा अरू किसान वा खरिदकर्ताले तपाईंलाई चिन्न यो विवरण राख्नुहोस्।'
                  : 'Fill this once so farmers and buyers know who they are talking to.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCD5C0] bg-white px-3 text-xs font-semibold text-[#5A4D40]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{lang === 'ne' ? 'बाहिरिनुहोस्' : 'Sign out'}</span>
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#261E16]">
              {lang === 'ne' ? 'तपाईंको नाम' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={firebaseUser.displayName || (lang === 'ne' ? 'जस्तै: राम बहादुर थापा' : 'e.g. Ram Bahadur')}
              className="min-h-[48px] w-full rounded-xl border border-[#CBBFA6] bg-white px-4 text-base text-[#261E16] focus:border-[#216835] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-[#261E16]">
              {lang === 'ne' ? 'तपाईं को हुनुहुन्छ?' : 'Choose Your Role'}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('farmer')}
                className={`flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-colors ${
                  role === 'farmer'
                    ? 'border-[#216835] bg-[#ECF3E8] text-[#184E27]'
                    : 'border-[#DCD5C0] bg-white text-[#5A4D40]'
                }`}
              >
                <Sprout className="h-6 w-6" />
                <span className="text-base font-bold">{lang === 'ne' ? 'किसान' : 'Farmer'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-colors ${
                  role === 'buyer'
                    ? 'border-[#7B5130] bg-[#F7EEE4] text-[#5C3A20]'
                    : 'border-[#DCD5C0] bg-white text-[#5A4D40]'
                }`}
              >
                <ShoppingBag className="h-6 w-6" />
                <span className="text-base font-bold">{lang === 'ne' ? 'खरिदकर्ता' : 'Buyer'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#261E16]">
              {lang === 'ne' ? 'जिल्ला' : 'District'}
            </label>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-[#CBBFA6] bg-white px-4 text-base text-[#261E16] focus:border-[#216835] focus:outline-none"
            >
              {NEPAL_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[lang]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#261E16]">
              {lang === 'ne' ? 'फोन नम्बर (ऐच्छिक — निजी राखिनेछ)' : 'Phone Number (optional — kept private)'}
            </label>
            <input
              type="tel"
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={lang === 'ne' ? 'दुवै जना राजी नभएसम्म कसैलाई देखिँदैन' : 'Hidden until both agree in chat'}
              className="min-h-[48px] w-full rounded-xl border border-[#CBBFA6] bg-white px-4 text-base text-[#261E16] focus:border-[#216835] focus:outline-none"
            />
            <p className="mt-1 text-xs text-[#5A4D40]">
              {lang === 'ne'
                ? 'कुनै पनि च्याटमा दुवै जनाले "नम्बर साटासाट" नथिचेसम्म यो नम्बर गोप्य रहन्छ।'
                : 'Your phone stays private unless both people click Share Phone inside a chat.'}
            </p>
          </div>

          {formError && (
            <p className="rounded-xl border border-[#E5B8B0] bg-[#FDECE8] px-4 py-2.5 text-sm font-semibold text-[#9C2415]">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#216835] px-5 text-base font-bold text-white hover:bg-[#184E27] disabled:opacity-60"
          >
            <Check className="h-5 w-5" />
            <span>
              {saving
                ? lang === 'ne'
                  ? 'सेभ हुँदैछ...'
                  : 'Saving...'
                : lang === 'ne'
                ? 'बजार सुरु गर्नुहोस्'
                : 'Enter Marketplace'}
            </span>
          </button>
        </form>
      </div>
    );
  }

  return <>{children}</>;
};
