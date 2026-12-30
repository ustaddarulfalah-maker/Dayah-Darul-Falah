import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const GOOGLE_WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/spreadsheets',
] as const;

const googleProvider = new GoogleAuthProvider();
for (const scope of GOOGLE_WORKSPACE_SCOPES) {
  googleProvider.addScope(scope);
}
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Access token kept strictly in memory (never localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuthListener = (
  onChange: (state: { user: User | null; accessToken: string | null }) => void
) => {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (!isSigningIn) {
        onChange({ user, accessToken: cachedAccessToken });
      }
    } else {
      cachedAccessToken = null;
      onChange({ user: null, accessToken: null });
    }
  });
};

export const signInWithGoogleWorkspace = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Token akses Google tidak diterima. Silakan coba masuk kembali.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export function formatReadableAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${window.location.hostname}" belum diizinkan untuk login. Tambahkan domain ini di Firebase Console > Authentication > Settings > Authorized domains, lalu coba lagi.`;
    case 'auth/popup-blocked':
      return 'Jendela pop-up login diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Jendela login ditutup sebelum selesai. Silakan coba masuk kembali.';
    case 'auth/operation-not-allowed':
      return 'Metode login Google belum diaktifkan di Firebase Console > Authentication > Sign-in method.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa jaringan Anda lalu coba lagi.';
    case 'auth/operation-not-supported-in-this-environment':
      return 'Login tidak didukung di tampilan ini. Buka website langsung di tab browser baru lalu coba lagi.';
    default:
      if (error instanceof Error && error.message) return error.message;
      return 'Gagal masuk dengan Google. Pastikan pop-up browser diizinkan.';
  }
}

export const getWorkspaceAccessToken = (): string | null => cachedAccessToken;

export const clearWorkspaceAccessToken = () => {
  cachedAccessToken = null;
};

export const logoutGoogle = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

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

export function formatReadableFirestoreError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    const msg = parsed.error || raw;
    if (msg.includes('permission') || msg.includes('PERMISSION_DENIED') || msg.includes('insufficient')) {
      return 'Akses ditolak. Pastikan Anda masuk dengan akun admin Dayah yang terverifikasi.';
    }
    if (msg.includes('offline')) {
      return 'Koneksi ke database sedang terputus. Periksa jaringan internet Anda lalu coba lagi.';
    }
    if (msg.includes('Quota exceeded')) {
      return 'Kuota harian database tercapai. Kuota akan diperbarui kembali pada tengah malam waktu Pasifik.';
    }
    return msg;
  } catch {
    if (raw.includes('permission') || raw.includes('insufficient')) {
      return 'Akses ditolak. Pastikan akun Google Anda memiliki izin admin.';
    }
    return raw;
  }
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testFirestoreConnection();
