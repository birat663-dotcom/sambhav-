import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import { UserPrivateInfo, UserProfile, UserRole } from '../utils/types';

interface SaveProfileInput {
  name: string;
  role: UserRole;
  districtId: string;
  phone?: string;
}

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  privateInfo: UserPrivateInfo | null;
  blockedIds: string[];
  isAdmin: boolean;
  needsOnboarding: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (input: SaveProfileInput) => Promise<void>;
  blockUser: (targetUid: string) => Promise<void>;
  unblockUser: (targetUid: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const loadUserRecords = useCallback(async (user: User) => {
    try {
      const profileRef = doc(db, 'users', user.uid);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as UserProfile);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error('Failed loading user profile:', error);
      setProfile(null);
    }

    try {
      const privRef = doc(db, 'users', user.uid, 'private', 'info');
      const privSnap = await getDoc(privRef);
      if (privSnap.exists()) {
        setPrivateInfo(privSnap.data() as UserPrivateInfo);
      } else {
        setPrivateInfo(null);
      }
    } catch (error) {
      console.error('Failed loading private info:', error);
      setPrivateInfo(null);
    }

    try {
      const blockedSnap = await getDocs(
        query(collection(db, 'users', user.uid, 'blocked'), limit(100))
      );
      setBlockedIds(blockedSnap.docs.map((d) => d.id));
    } catch (error) {
      console.error('Failed loading block list:', error);
      setBlockedIds([]);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (user) {
        await loadUserRecords(user);
      } else {
        setProfile(null);
        setPrivateInfo(null);
        setBlockedIds([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadUserRecords]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('पप-अप रोकियो। कृपया ब्राउजरमा पप-अप खोल्नुहोस्।');
      } else {
        setAuthError('लगइन हुन सकेन। इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveProfile = useCallback(
    async ({ name, role, districtId, phone }: SaveProfileInput) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not signed in');
      const cleanName = name.trim().slice(0, 60);
      const cleanPhone = (phone ?? privateInfo?.phone ?? '').trim().slice(0, 20);
      const cleanEmail = (user.email || '').slice(0, 120);

      const profilePath = `users/${user.uid}`;
      try {
        const profileRef = doc(db, 'users', user.uid);
        if (profile) {
          await updateDoc(profileRef, {
            name: cleanName,
            role,
            districtId,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(profileRef, {
            uid: user.uid,
            name: cleanName,
            role,
            districtId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, profile ? OperationType.UPDATE : OperationType.CREATE, profilePath);
      }

      const privatePath = `users/${user.uid}/private/info`;
      try {
        const privRef = doc(db, 'users', user.uid, 'private', 'info');
        if (privateInfo) {
          await updateDoc(privRef, {
            email: cleanEmail,
            phone: cleanPhone,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(privRef, {
            uid: user.uid,
            email: cleanEmail,
            phone: cleanPhone,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          privateInfo ? OperationType.UPDATE : OperationType.CREATE,
          privatePath
        );
      }

      await loadUserRecords(user);
    },
    [profile, privateInfo, loadUserRecords]
  );

  const blockUser = useCallback(async (targetUid: string) => {
    const user = auth.currentUser;
    if (!user || !targetUid || targetUid === user.uid) return;
    const path = `users/${user.uid}/blocked/${targetUid}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'blocked', targetUid), {
        blockedUid: targetUid,
        createdAt: serverTimestamp(),
      });
      setBlockedIds((prev) => (prev.includes(targetUid) ? prev : [...prev, targetUid]));
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  const unblockUser = useCallback(async (targetUid: string) => {
    const user = auth.currentUser;
    if (!user || !targetUid) return;
    const path = `users/${user.uid}/blocked/${targetUid}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'blocked', targetUid));
      setBlockedIds((prev) => prev.filter((id) => id !== targetUid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await loadUserRecords(auth.currentUser);
    }
  }, [loadUserRecords]);

  const isAdmin = Boolean(firebaseUser?.emailVerified && firebaseUser?.email === ADMIN_EMAIL);
  const needsOnboarding = Boolean(firebaseUser && !profile);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        privateInfo,
        blockedIds,
        isAdmin,
        needsOnboarding,
        authError,
        signingIn,
        signInWithGoogle,
        logout,
        saveProfile,
        blockUser,
        unblockUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
