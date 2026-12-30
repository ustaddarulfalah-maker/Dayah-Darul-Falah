export type Gender = 'Laki-laki' | 'Perempuan';
export type RegistrationStatus = 'Menunggu' | 'Terverifikasi' | 'Diterima' | 'Ditolak';
export type SchedulePeriod = 'Subuh & Pagi' | 'Siang' | 'Sore' | 'Malam';
export type GalleryCategory = 'Fasilitas' | 'Kegiatan' | 'Kebersamaan';

export interface RegistrationRecord {
  id: string;
  regNumber: string;
  namaLengkap: string;
  jenisKelamin: Gender;
  tempatLahir: string;
  tanggalLahir: string;
  nik: string;
  alamatLengkap: string;
  namaOrangTua: string;
  noHpWali: string;
  programPilihan: string;
  jenjangPendidikan: string;
  asalSekolah: string;
  riwayatKesehatan: string;
  motivasi: string;
  status: RegistrationStatus;
  catatanAdmin: string;
  syncedToSheet: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface RegistrationInput {
  namaLengkap: string;
  jenisKelamin: Gender;
  tempatLahir: string;
  tanggalLahir: string;
  nik: string;
  alamatLengkap: string;
  namaOrangTua: string;
  noHpWali: string;
  programPilihan: string;
  jenjangPendidikan: string;
  asalSekolah: string;
  riwayatKesehatan: string;
  motivasi: string;
}

export interface DriveSyncSettings {
  spreadsheetId: string;
  spreadsheetUrl: string;
  spreadsheetTitle: string;
  folderId: string;
  folderUrl: string;
  lastSyncedAt: string;
  lastExcelBackupUrl: string;
  lastExcelBackupName: string;
}

export interface ProgramItem {
  id: string;
  title: string;
  level: string;
  duration: string;
  description: string;
  focus: string;
  order: number;
}

export interface ScheduleItem {
  id: string;
  time: string;
  period: SchedulePeriod;
  activity: string;
  detail: string;
  order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  imageUrl: string;
  dateLabel: string;
  order: number;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
  modifiedTime: string;
  size?: string;
}

export const REGISTRATION_STATUS_OPTIONS: RegistrationStatus[] = [
  'Menunggu',
  'Terverifikasi',
  'Diterima',
  'Ditolak',
];

export const EDUCATION_LEVEL_OPTIONS = [
  'SD / MI',
  'SMP / MTs',
  'SMA / MA / SMK',
  'Lulusan SMA / Umum',
];

export const ADMIN_EMAIL = 'ustaddarulfalah@gmail.com';
export const FACEBOOK_URL = 'https://www.facebook.com/share/1A2PNtWXD2/';
