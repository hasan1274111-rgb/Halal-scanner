import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  HalalStatus,
  ProductReport,
  ProductSuggestion,
  ScanRecord,
  UserList,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) || 'item';
}

export async function syncUserProfileToCloud(
  user: User,
  prefs: {
    languageCode: string;
    cityId: string;
    hijriAdjustment: number;
    calculationMethod: string;
    asrMethod: 'Standard' | 'Hanafi';
    notificationsEnabled: boolean;
  }
): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const mutableFields = {
    displayName: (user.displayName ?? '').slice(0, 120),
    email: (user.email ?? '').slice(0, 200),
    languageCode: prefs.languageCode.slice(0, 16),
    cityId: prefs.cityId.slice(0, 64),
    hijriAdjustment: Math.max(-2, Math.min(2, Math.trunc(prefs.hijriAdjustment))),
    calculationMethod: prefs.calculationMethod.slice(0, 40),
    asrMethod: prefs.asrMethod,
    notificationsEnabled: Boolean(prefs.notificationsEnabled),
    updatedAt: serverTimestamp(),
  };
  try {
    const snap = await getDocFromServer(ref);
    if (snap.exists()) {
      await updateDoc(ref, mutableFields);
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserCloudState(uid: string): Promise<{
  favoriteIds: string[];
  lists: UserList[];
  scanHistory: ScanRecord[];
  savedDuaIds: string[];
  reports: ProductReport[];
  suggestions: ProductSuggestion[];
}> {
  const favPath = `users/${uid}/favorites`;
  const listPath = `users/${uid}/lists`;
  const scanPath = `users/${uid}/scanHistory`;
  const duaPath = `users/${uid}/savedDuas`;
  const reportPath = `users/${uid}/reports`;
  const suggPath = `users/${uid}/suggestions`;

  try {
    const [favSnap, listSnap, scanSnap, duaSnap, reportSnap, suggSnap] = await Promise.all([
      getDocs(query(collection(db, favPath), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, listPath), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, scanPath), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, duaPath), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, reportPath), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, suggPath), where('ownerId', '==', uid), limit(50))),
    ]);

    return {
      favoriteIds: favSnap.docs.map((d) => String(d.data().productId ?? d.id)),
      lists: listSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? 'Halal List'),
          description: String(data.description ?? ''),
          productIds: Array.isArray(data.productIds) ? data.productIds.map(String) : [],
          createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
          updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      }),
      scanHistory: scanSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          productId: String(data.productId ?? ''),
          productName: String(data.productName ?? ''),
          brand: String(data.brand ?? ''),
          barcode: String(data.barcode ?? ''),
          status: (data.status as HalalStatus) ?? 'Unknown',
          scanType: data.scanType ?? 'barcode',
          scannedAt: data.scannedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      }),
      savedDuaIds: duaSnap.docs.map((d) => String(d.data().duaId ?? d.id)),
      reports: reportSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          productId: String(data.productId ?? ''),
          productName: String(data.productName ?? ''),
          reason: String(data.reason ?? ''),
          details: String(data.details ?? ''),
          status: data.status === 'Reviewed' ? 'Reviewed' : 'Pending Review',
          createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      }),
      suggestions: suggSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          barcode: String(data.barcode ?? ''),
          productName: String(data.productName ?? ''),
          brand: String(data.brand ?? ''),
          category: String(data.category ?? 'Other'),
          ingredientsText: String(data.ingredientsText ?? ''),
          status: data.status === 'Under Review' ? 'Under Review' : 'Submitted',
          createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}`);
  }
}

export async function saveFavoriteToCloud(
  uid: string,
  product: { id: string; name: string; brand: string; status: HalalStatus }
): Promise<void> {
  const safeId = sanitizeId(product.id);
  const path = `users/${uid}/favorites/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'favorites', safeId), {
      ownerId: uid,
      productId: safeId,
      productName: product.name.slice(0, 160),
      brand: product.brand.slice(0, 120),
      status: product.status,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeFavoriteFromCloud(uid: string, productId: string): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `users/${uid}/favorites/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'favorites', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createListInCloud(uid: string, list: UserList): Promise<void> {
  const safeId = sanitizeId(list.id);
  const path = `users/${uid}/lists/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'lists', safeId), {
      ownerId: uid,
      name: list.name.slice(0, 80),
      description: list.description.slice(0, 240),
      productIds: list.productIds.slice(0, 50),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateListInCloud(
  uid: string,
  listId: string,
  updates: { name?: string; description?: string; productIds?: string[] }
): Promise<void> {
  const safeId = sanitizeId(listId);
  const path = `users/${uid}/lists/${safeId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.name !== undefined) payload.name = updates.name.slice(0, 80);
    if (updates.description !== undefined) payload.description = updates.description.slice(0, 240);
    if (updates.productIds !== undefined) payload.productIds = updates.productIds.slice(0, 50);
    await updateDoc(doc(db, 'users', uid, 'lists', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteListInCloud(uid: string, listId: string): Promise<void> {
  const safeId = sanitizeId(listId);
  const path = `users/${uid}/lists/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'lists', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveScanRecordToCloud(uid: string, record: ScanRecord): Promise<void> {
  const safeId = sanitizeId(record.id);
  const path = `users/${uid}/scanHistory/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'scanHistory', safeId), {
      ownerId: uid,
      productId: sanitizeId(record.productId),
      productName: record.productName.slice(0, 160),
      brand: record.brand.slice(0, 120),
      barcode: record.barcode.slice(0, 64),
      status: record.status,
      scanType: record.scanType,
      scannedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveDuaBookmarkToCloud(
  uid: string,
  dua: { id: string; title: string }
): Promise<void> {
  const safeId = sanitizeId(dua.id);
  const path = `users/${uid}/savedDuas/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedDuas', safeId), {
      ownerId: uid,
      duaId: safeId,
      title: dua.title.slice(0, 140),
      savedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeDuaBookmarkFromCloud(uid: string, duaId: string): Promise<void> {
  const safeId = sanitizeId(duaId);
  const path = `users/${uid}/savedDuas/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedDuas', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveReportToCloud(uid: string, report: ProductReport): Promise<void> {
  const safeId = sanitizeId(report.id);
  const path = `users/${uid}/reports/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'reports', safeId), {
      ownerId: uid,
      productId: sanitizeId(report.productId),
      productName: report.productName.slice(0, 160),
      reason: report.reason.slice(0, 120),
      details: report.details.slice(0, 600),
      status: 'Pending Review',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveSuggestionToCloud(
  uid: string,
  suggestion: ProductSuggestion
): Promise<void> {
  const safeId = sanitizeId(suggestion.id);
  const path = `users/${uid}/suggestions/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'suggestions', safeId), {
      ownerId: uid,
      barcode: suggestion.barcode.slice(0, 64),
      productName: suggestion.productName.slice(0, 160),
      brand: suggestion.brand.slice(0, 120),
      category: suggestion.category.slice(0, 80),
      ingredientsText: suggestion.ingredientsText.slice(0, 1500),
      status: 'Submitted',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
