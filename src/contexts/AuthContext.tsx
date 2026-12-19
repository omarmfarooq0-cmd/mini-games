import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  auth,
  fetchUserFavorites,
  fetchUserScores,
  saveUserScore,
  syncUserProfile,
  toggleUserFavorite,
  type PlayerScoreRecord,
  type UserProfileRecord,
} from '../lib/firebase';

const GUEST_FAVORITES_KEY = 'gamezone_guest_favorites_v1';
const GUEST_SCORES_KEY = 'gamezone_guest_scores_v1';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  favorites: string[];
  scores: Record<string, PlayerScoreRecord>;
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  openAuthModal: (mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  toggleFavorite: (gameId: string) => Promise<void>;
  recordScore: (gameId: string, score: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadGuestFavorites(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadGuestScores(): Record<string, PlayerScoreRecord> {
  try {
    const raw = localStorage.getItem(GUEST_SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, PlayerScoreRecord>) : {};
  } catch {
    return {};
  }
}

export function translateAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/email-already-in-use':
      return 'هذا البريد الإلكتروني مسجل مسبقًا. يمكنك تسجيل الدخول مباشرة.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة جدًا. يرجى اختيار 6 أحرف على الأقل.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
    case 'auth/popup-blocked':
      return 'قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة. يرجى السماح بها ثم إعادة المحاولة.';
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل حاليًا في إعدادات Firebase Console. يمكنك استخدام زر المتابعة بحساب Google فورًا.';
    case 'auth/too-many-requests':
      return 'عدد المحاولات مرتفع. يرجى الانتظار قليلًا ثم المحاولة مجددًا.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالشبكة. يرجى التحقق من اتصالك بالإنترنت.';
    default:
      return error instanceof Error ? error.message : 'حدث خطأ أثناء المصادقة. حاول مرة أخرى.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => loadGuestFavorites());
  const [scores, setScores] = useState<Record<string, PlayerScoreRecord>>(() => loadGuestScores());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const [profRes, favsRes, scoresRes] = await Promise.allSettled([
          syncUserProfile(nextUser),
          fetchUserFavorites(nextUser.uid),
          fetchUserScores(nextUser.uid),
        ]);
        if (profRes.status === 'fulfilled') {
          setProfile(profRes.value);
        } else {
          console.error('Failed to sync user profile:', profRes.reason);
        }
        if (favsRes.status === 'fulfilled') {
          setFavorites(favsRes.value);
        } else {
          console.error('Failed to load user favorites:', favsRes.reason);
        }
        if (scoresRes.status === 'fulfilled') {
          setScores(scoresRes.value);
        } else {
          console.error('Failed to load user scores:', scoresRes.reason);
        }
      } else {
        setProfile(null);
        setFavorites(loadGuestFavorites());
        setScores(loadGuestScores());
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
    setAuthModalOpen(false);
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    setAuthModalOpen(false);
  }, []);

  const registerWithEmail = useCallback(async (displayName: string, email: string, password: string) => {
    const cleanName = displayName.trim();
    if (cleanName.length < 2) {
      throw new Error('يرجى إدخال اسم لا يقل عن حرفين.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: cleanName });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email dispatch may fail softly in sandboxed environments
    }
    const prof = await syncUserProfile(cred.user, cleanName);
    setProfile(prof);
    setAuthModalOpen(false);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const toggleFavorite = useCallback(
    async (gameId: string) => {
      const isFav = favorites.includes(gameId);
      const next = isFav ? favorites.filter((id) => id !== gameId) : [...favorites, gameId];
      setFavorites(next);

      if (user) {
        try {
          await toggleUserFavorite(user.uid, gameId, !isFav);
        } catch (err) {
          // Revert on failure
          setFavorites(favorites);
          console.error(err);
        }
      } else {
        try {
          localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
    },
    [favorites, user]
  );

  const recordScore = useCallback(
    async (gameId: string, score: number) => {
      const current = scores[gameId];
      const nextBest = Math.max(current?.bestScore || 0, Math.round(score));
      const nextPlays = (current?.plays || 0) + 1;
      const optimistic: PlayerScoreRecord = {
        userId: user?.uid || 'guest',
        gameId,
        bestScore: nextBest,
        plays: nextPlays,
      };
      const nextMap = { ...scores, [gameId]: optimistic };
      setScores(nextMap);

      if (user) {
        try {
          const saved = await saveUserScore(user.uid, gameId, score, current);
          setScores((prev) => ({ ...prev, [gameId]: saved }));
        } catch (err) {
          console.error(err);
        }
      } else {
        try {
          localStorage.setItem(GUEST_SCORES_KEY, JSON.stringify(nextMap));
        } catch {
          // Ignore storage errors
        }
      }
    },
    [scores, user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        favorites,
        scores,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resendVerificationEmail,
        logout,
        toggleFavorite,
        recordScore,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
