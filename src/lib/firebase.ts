import { initializeApp } from 'firebase/app';
import { getAuth, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

// Validation limits synced with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  DISPLAY_NAME_MIN: 2,
  DISPLAY_NAME_MAX: 60,
  EMAIL_MIN: 5,
  EMAIL_MAX: 120,
  PHOTO_URL_MAX: 500,
  COMMENT_MIN: 3,
  COMMENT_MAX: 600,
  RATING_MIN: 1,
  RATING_MAX: 5,
  SCORE_MAX: 1000000,
  PLAYS_MAX: 100000,
} as const;

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GameReviewRecord {
  id: string;
  gameId: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PlayerScoreRecord {
  userId: string;
  gameId: string;
  bestScore: number;
  plays: number;
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

const inFlightProfileSyncs = new Map<string, Promise<UserProfileRecord>>();

export async function syncUserProfile(user: User, preferredName?: string): Promise<UserProfileRecord> {
  const existingPromise = inFlightProfileSyncs.get(user.uid);
  if (existingPromise && !preferredName) {
    return existingPromise;
  }

  const run = async (): Promise<UserProfileRecord> => {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    const rawName = preferredName || user.displayName || user.email?.split('@')[0] || 'لاعب';
    const safeName = clampStr(rawName.length >= 2 ? rawName : 'لاعب جديد', VALIDATION_LIMITS.DISPLAY_NAME_MAX);
    const safeEmail = clampStr(user.email || '', VALIDATION_LIMITS.EMAIL_MAX);
    const safePhoto = user.photoURL ? clampStr(user.photoURL, VALIDATION_LIMITS.PHOTO_URL_MAX) : undefined;

    try {
      return await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) {
          const payload: Record<string, unknown> = {
            uid: user.uid,
            displayName: safeName,
            email: safeEmail,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (safePhoto) {
            payload.photoURL = safePhoto;
          }
          tx.set(ref, payload);
          return {
            uid: user.uid,
            displayName: safeName,
            email: safeEmail,
            photoURL: safePhoto,
          };
        }

        const existingData = snap.data() as UserProfileRecord;
        const nextName = preferredName ? safeName : existingData.displayName || safeName;
        const needsPhotoUpdate = Boolean(safePhoto && safePhoto !== existingData.photoURL);
        if (nextName !== existingData.displayName || needsPhotoUpdate) {
          const updatePayload: Record<string, unknown> = {
            displayName: nextName,
            updatedAt: serverTimestamp(),
          };
          if (needsPhotoUpdate && safePhoto) {
            updatePayload.photoURL = safePhoto;
          }
          tx.update(ref, updatePayload);
        }
        return {
          ...existingData,
          displayName: nextName,
          photoURL: safePhoto ?? existingData.photoURL,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const promise = run().finally(() => {
    inFlightProfileSyncs.delete(user.uid);
  });
  inFlightProfileSyncs.set(user.uid, promise);
  return promise;
}

export async function fetchUserFavorites(userId: string): Promise<string[]> {
  const path = `users/${userId}/favorites`;
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data().gameId as string).filter(Boolean);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleUserFavorite(userId: string, gameId: string, shouldFavorite: boolean): Promise<void> {
  const path = `users/${userId}/favorites/${gameId}`;
  const ref = doc(db, 'users', userId, 'favorites', gameId);
  try {
    if (shouldFavorite) {
      await setDoc(ref, {
        userId,
        gameId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, shouldFavorite ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function fetchUserScores(userId: string): Promise<Record<string, PlayerScoreRecord>> {
  const path = `users/${userId}/scores`;
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    const out: Record<string, PlayerScoreRecord> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as PlayerScoreRecord;
      if (data.gameId) {
        out[data.gameId] = {
          userId: data.userId,
          gameId: data.gameId,
          bestScore: Number(data.bestScore) || 0,
          plays: Number(data.plays) || 1,
        };
      }
    });
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserScore(
  userId: string,
  gameId: string,
  score: number,
  currentRecord?: PlayerScoreRecord
): Promise<PlayerScoreRecord> {
  const boundedScore = Math.max(0, Math.min(VALIDATION_LIMITS.SCORE_MAX, Math.round(score)));
  const path = `users/${userId}/scores/${gameId}`;
  const ref = doc(db, 'users', userId, 'scores', gameId);
  try {
    if (!currentRecord) {
      const next: PlayerScoreRecord = {
        userId,
        gameId,
        bestScore: boundedScore,
        plays: 1,
      };
      await setDoc(ref, {
        ...next,
        updatedAt: serverTimestamp(),
      });
      return next;
    }

    const nextBest = Math.max(currentRecord.bestScore, boundedScore);
    const nextPlays = Math.min(VALIDATION_LIMITS.PLAYS_MAX, currentRecord.plays + 1);
    await updateDoc(ref, {
      bestScore: nextBest,
      plays: nextPlays,
      updatedAt: serverTimestamp(),
    });
    return {
      userId,
      gameId,
      bestScore: nextBest,
      plays: nextPlays,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchGameReviews(gameId: string): Promise<GameReviewRecord[]> {
  const path = `games/${gameId}/reviews`;
  try {
    const q = query(collection(db, path), where('gameId', '==', gameId), limit(40));
    const snap = await getDocs(q);
    const items: GameReviewRecord[] = snap.docs.map((d) => {
      const data = d.data();
      const createdTs = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      const updatedTs = data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : createdTs;
      return {
        id: d.id,
        gameId: String(data.gameId || gameId),
        authorId: String(data.authorId || d.id),
        authorName: String(data.authorName || 'لاعب'),
        rating: Number(data.rating) || 5,
        comment: String(data.comment || ''),
        createdAtMs: createdTs,
        updatedAtMs: updatedTs,
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertGameReview(
  gameId: string,
  user: User,
  authorName: string,
  rating: number,
  comment: string,
  isExisting: boolean
): Promise<void> {
  const path = `games/${gameId}/reviews/${user.uid}`;
  const ref = doc(db, 'games', gameId, 'reviews', user.uid);
  const safeName = clampStr(authorName.length >= 2 ? authorName : 'لاعب', VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const safeComment = clampStr(comment, VALIDATION_LIMITS.COMMENT_MAX);
  const safeRating = Math.max(
    VALIDATION_LIMITS.RATING_MIN,
    Math.min(VALIDATION_LIMITS.RATING_MAX, Math.round(rating))
  );

  if (safeComment.length < VALIDATION_LIMITS.COMMENT_MIN) {
    throw new Error('يجب أن يحتوي التعليق على 3 أحرف على الأقل.');
  }

  try {
    if (isExisting) {
      await updateDoc(ref, {
        authorName: safeName,
        rating: safeRating,
        comment: safeComment,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        gameId,
        authorId: user.uid,
        authorName: safeName,
        rating: safeRating,
        comment: safeComment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteGameReview(gameId: string, userId: string): Promise<void> {
  const path = `games/${gameId}/reviews/${userId}`;
  const ref = doc(db, 'games', gameId, 'reviews', userId);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
