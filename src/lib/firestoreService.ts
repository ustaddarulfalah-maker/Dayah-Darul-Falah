import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_GALLERY, DEFAULT_PROGRAMS, DEFAULT_SCHEDULES } from '../data/defaultContent';
import type {
  DriveSyncSettings,
  GalleryItem,
  ProgramItem,
  RegistrationInput,
  RegistrationRecord,
  RegistrationStatus,
  ScheduleItem,
} from '../types/pesantren';
import { db, handleFirestoreError, OperationType } from './firebase';

function toJsDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function generateRegNumber(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 9000);
  const tail = Date.now().toString(36).slice(-2).toUpperCase();
  return `DF-${year}-${num}${tail}`;
}

function cleanStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

// ---------- REGISTRATIONS ----------

export async function submitSantriRegistration(
  input: RegistrationInput
): Promise<{ id: string; regNumber: string }> {
  const id = generateId('reg');
  const regNumber = generateRegNumber();
  const path = `registrations/${id}`;

  const payload = {
    regNumber,
    namaLengkap: cleanStr(input.namaLengkap, 120),
    jenisKelamin: input.jenisKelamin,
    tempatLahir: cleanStr(input.tempatLahir, 80),
    tanggalLahir: cleanStr(input.tanggalLahir, 20),
    nik: cleanStr(input.nik.replace(/\D/g, ''), 20),
    alamatLengkap: cleanStr(input.alamatLengkap, 300),
    namaOrangTua: cleanStr(input.namaOrangTua, 120),
    noHpWali: cleanStr(input.noHpWali, 24),
    programPilihan: cleanStr(input.programPilihan, 100),
    jenjangPendidikan: cleanStr(input.jenjangPendidikan, 60),
    asalSekolah: cleanStr(input.asalSekolah, 120),
    riwayatKesehatan: cleanStr(input.riwayatKesehatan, 250),
    motivasi: cleanStr(input.motivasi, 400),
    status: 'Menunggu' as RegistrationStatus,
    catatanAdmin: '',
    syncedToSheet: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'registrations', id), payload);
    return { id, regNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchRegistrationsAdmin(): Promise<RegistrationRecord[]> {
  const colPath = 'registrations';
  try {
    const q = query(collection(db, colPath), orderBy('createdAt', 'desc'), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        regNumber: String(data.regNumber || ''),
        namaLengkap: String(data.namaLengkap || ''),
        jenisKelamin: data.jenisKelamin === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
        tempatLahir: String(data.tempatLahir || ''),
        tanggalLahir: String(data.tanggalLahir || ''),
        nik: String(data.nik || ''),
        alamatLengkap: String(data.alamatLengkap || ''),
        namaOrangTua: String(data.namaOrangTua || ''),
        noHpWali: String(data.noHpWali || ''),
        programPilihan: String(data.programPilihan || ''),
        jenjangPendidikan: String(data.jenjangPendidikan || ''),
        asalSekolah: String(data.asalSekolah || ''),
        riwayatKesehatan: String(data.riwayatKesehatan || ''),
        motivasi: String(data.motivasi || ''),
        status: (data.status as RegistrationStatus) || 'Menunggu',
        catatanAdmin: String(data.catatanAdmin || ''),
        syncedToSheet: Boolean(data.syncedToSheet),
        createdAt: toJsDate(data.createdAt),
        updatedAt: toJsDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function updateRegistrationStatus(
  id: string,
  status: RegistrationStatus,
  catatanAdmin: string
): Promise<void> {
  const path = `registrations/${id}`;
  try {
    await updateDoc(doc(db, 'registrations', id), {
      status,
      catatanAdmin: cleanStr(catatanAdmin, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markRegistrationsSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of ids.slice(0, 450)) {
      batch.update(doc(db, 'registrations', id), {
        syncedToSheet: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'registrations');
  }
}

export async function deleteRegistrationAdmin(id: string): Promise<void> {
  const path = `registrations/${id}`;
  try {
    await deleteDoc(doc(db, 'registrations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- DRIVE SETTINGS ----------

export async function fetchDriveSettings(): Promise<DriveSyncSettings | null> {
  const path = 'settings/driveSync';
  try {
    const snap = await getDoc(doc(db, 'settings', 'driveSync'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      spreadsheetId: String(d.spreadsheetId || ''),
      spreadsheetUrl: String(d.spreadsheetUrl || ''),
      spreadsheetTitle: String(d.spreadsheetTitle || ''),
      folderId: String(d.folderId || ''),
      folderUrl: String(d.folderUrl || ''),
      lastSyncedAt: String(d.lastSyncedAt || ''),
      lastExcelBackupUrl: String(d.lastExcelBackupUrl || ''),
      lastExcelBackupName: String(d.lastExcelBackupName || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDriveSettings(settings: DriveSyncSettings): Promise<void> {
  const path = 'settings/driveSync';
  try {
    await setDoc(doc(db, 'settings', 'driveSync'), {
      spreadsheetId: cleanStr(settings.spreadsheetId, 160),
      spreadsheetUrl: cleanStr(settings.spreadsheetUrl, 400),
      spreadsheetTitle: cleanStr(settings.spreadsheetTitle, 160),
      folderId: cleanStr(settings.folderId, 160),
      folderUrl: cleanStr(settings.folderUrl, 400),
      lastSyncedAt: cleanStr(settings.lastSyncedAt, 60),
      lastExcelBackupUrl: cleanStr(settings.lastExcelBackupUrl, 400),
      lastExcelBackupName: cleanStr(settings.lastExcelBackupName, 180),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- PUBLIC CONTENT (PROGRAMS, SCHEDULES, GALLERY) ----------

export async function fetchPublicPrograms(): Promise<{ items: ProgramItem[]; fromDb: boolean }> {
  try {
    const q = query(collection(db, 'programs'), orderBy('order', 'asc'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return { items: DEFAULT_PROGRAMS, fromDb: false };
    return {
      fromDb: true,
      items: snap.docs.map((d) => ({
        id: d.id,
        title: String(d.data().title || ''),
        level: String(d.data().level || ''),
        duration: String(d.data().duration || ''),
        description: String(d.data().description || ''),
        focus: String(d.data().focus || ''),
        order: Number(d.data().order || 0),
      })),
    };
  } catch {
    return { items: DEFAULT_PROGRAMS, fromDb: false };
  }
}

export async function fetchPublicSchedules(): Promise<{ items: ScheduleItem[]; fromDb: boolean }> {
  try {
    const q = query(collection(db, 'schedules'), orderBy('order', 'asc'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return { items: DEFAULT_SCHEDULES, fromDb: false };
    return {
      fromDb: true,
      items: snap.docs.map((d) => ({
        id: d.id,
        time: String(d.data().time || ''),
        period: d.data().period,
        activity: String(d.data().activity || ''),
        detail: String(d.data().detail || ''),
        order: Number(d.data().order || 0),
      })),
    };
  } catch {
    return { items: DEFAULT_SCHEDULES, fromDb: false };
  }
}

export async function fetchPublicGallery(): Promise<{ items: GalleryItem[]; fromDb: boolean }> {
  try {
    const q = query(collection(db, 'gallery'), orderBy('order', 'asc'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return { items: DEFAULT_GALLERY, fromDb: false };
    return {
      fromDb: true,
      items: snap.docs.map((d) => ({
        id: d.id,
        title: String(d.data().title || ''),
        category: d.data().category,
        caption: String(d.data().caption || ''),
        imageUrl: String(d.data().imageUrl || ''),
        dateLabel: String(d.data().dateLabel || ''),
        order: Number(d.data().order || 0),
      })),
    };
  } catch {
    return { items: DEFAULT_GALLERY, fromDb: false };
  }
}

// Explicit admin seeding helper (called only by user click in Admin Dashboard)
export async function seedDefaultContentToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const p of DEFAULT_PROGRAMS) {
      batch.set(doc(db, 'programs', p.id), {
        title: p.title,
        level: p.level,
        duration: p.duration,
        description: p.description,
        focus: p.focus,
        order: p.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const s of DEFAULT_SCHEDULES) {
      batch.set(doc(db, 'schedules', s.id), {
        time: s.time,
        period: s.period,
        activity: s.activity,
        detail: s.detail,
        order: s.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const g of DEFAULT_GALLERY) {
      batch.set(doc(db, 'gallery', g.id), {
        title: g.title,
        category: g.category,
        caption: g.caption,
        imageUrl: g.imageUrl,
        dateLabel: g.dateLabel,
        order: g.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'content-seed');
  }
}

export async function saveProgramAdmin(
  item: Omit<ProgramItem, 'id'> & { id?: string }
): Promise<string> {
  const id = item.id || generateId('prog');
  const isEdit = Boolean(item.id);
  const path = `programs/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'programs', id), {
        title: cleanStr(item.title, 100),
        level: cleanStr(item.level, 60),
        duration: cleanStr(item.duration, 60),
        description: cleanStr(item.description, 400),
        focus: cleanStr(item.focus, 240),
        order: Math.max(0, Math.min(1000, Number(item.order) || 1)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'programs', id), {
        title: cleanStr(item.title, 100),
        level: cleanStr(item.level, 60),
        duration: cleanStr(item.duration, 60),
        description: cleanStr(item.description, 400),
        focus: cleanStr(item.focus, 240),
        order: Math.max(0, Math.min(1000, Number(item.order) || 1)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProgramAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'programs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `programs/${id}`);
  }
}

export async function saveScheduleAdmin(
  item: Omit<ScheduleItem, 'id'> & { id?: string }
): Promise<string> {
  const id = item.id || generateId('sch');
  const isEdit = Boolean(item.id);
  const path = `schedules/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'schedules', id), {
        time: cleanStr(item.time, 40),
        period: item.period,
        activity: cleanStr(item.activity, 120),
        detail: cleanStr(item.detail, 240),
        order: Math.max(0, Math.min(1000, Number(item.order) || 1)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'schedules', id), {
        time: cleanStr(item.time, 40),
        period: item.period,
        activity: cleanStr(item.activity, 120),
        detail: cleanStr(item.detail, 240),
        order: Math.max(0, Math.min(1000, Number(item.order) || 1)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteScheduleAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'schedules', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `schedules/${id}`);
  }
}

export async function saveGalleryAdmin(
  item: Omit<GalleryItem, 'id'> & { id?: string }
): Promise<string> {
  const id = item.id || generateId('gal');
  const isEdit = Boolean(item.id);
  const path = `gallery/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'gallery', id), {
        title: cleanStr(item.title, 100),
        category: item.category,
        caption: cleanStr(item.caption, 280),
        imageUrl: cleanStr(item.imageUrl, 500),
        dateLabel: cleanStr(item.dateLabel, 50),
        order: Math.max(0, Math.min(1000, Number(item.order) || 1)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'gallery', id), {
        title: cleanStr(item.title, 100),
        category: item.category,
        caption: cleanStr(item.caption, 280),
        imageUrl: cleanStr(item.imageUrl, 500),
        dateLabel: cleanStr(item.dateLabel, 50),
        order: Math.max(0, Math.min(1000, Number(item.order) || 1)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteGalleryAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}
