import * as XLSX from 'xlsx';
import type { RegistrationRecord } from '../types/pesantren';

export const EXCEL_HEADERS = [
  'No. Pendaftaran',
  'Tanggal Daftar',
  'Nama Lengkap',
  'Jenis Kelamin',
  'Tempat Lahir',
  'Tanggal Lahir',
  'NIK',
  'Alamat Lengkap',
  'Nama Orang Tua / Wali',
  'No. HP / WhatsApp',
  'Program Pilihan',
  'Pendidikan Terakhir',
  'Asal Sekolah',
  'Catatan Kesehatan',
  'Motivasi',
  'Status Seleksi',
  'Catatan Admin',
];

function formatIndoDate(date: Date | null | undefined): string {
  if (!date) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function registrationToRow(record: RegistrationRecord): (string | number)[] {
  return [
    record.regNumber,
    formatIndoDate(record.createdAt),
    record.namaLengkap,
    record.jenisKelamin,
    record.tempatLahir,
    record.tanggalLahir,
    record.nik || '-',
    record.alamatLengkap,
    record.namaOrangTua,
    record.noHpWali,
    record.programPilihan,
    record.jenjangPendidikan,
    record.asalSekolah,
    record.riwayatKesehatan || '-',
    record.motivasi || '-',
    record.status,
    record.catatanAdmin || '-',
  ];
}

export function buildExcelWorkbook(records: RegistrationRecord[]): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Data Pendaftar
  const rows = [EXCEL_HEADERS, ...records.map(registrationToRow)];
  const wsData = XLSX.utils.aoa_to_sheet(rows);
  wsData['!cols'] = [
    { wch: 16 },
    { wch: 20 },
    { wch: 26 },
    { wch: 13 },
    { wch: 16 },
    { wch: 14 },
    { wch: 20 },
    { wch: 36 },
    { wch: 24 },
    { wch: 18 },
    { wch: 30 },
    { wch: 18 },
    { wch: 24 },
    { wch: 24 },
    { wch: 32 },
    { wch: 15 },
    { wch: 26 },
  ];
  wsData['!autofilter'] = { ref: `A1:Q${Math.max(rows.length, 1)}` };
  XLSX.utils.book_append_sheet(wb, wsData, 'Data Pendaftar');

  // Sheet 2: Ringkasan Statistik
  const total = records.length;
  const putra = records.filter((r) => r.jenisKelamin === 'Laki-laki').length;
  const putri = records.filter((r) => r.jenisKelamin === 'Perempuan').length;
  const menunggu = records.filter((r) => r.status === 'Menunggu').length;
  const terverifikasi = records.filter((r) => r.status === 'Terverifikasi').length;
  const diterima = records.filter((r) => r.status === 'Diterima').length;
  const ditolak = records.filter((r) => r.status === 'Ditolak').length;

  const programCounts = new Map<string, number>();
  for (const r of records) {
    programCounts.set(r.programPilihan, (programCounts.get(r.programPilihan) || 0) + 1);
  }

  const summaryRows: (string | number)[][] = [
    ['REKAP PENDAFTARAN SANTRI BARU'],
    ['Dayah Madinatuddiniyyah Darul Falah Al-Aziziyyah'],
    ['Dicetak pada', formatIndoDate(new Date())],
    [],
    ['RINGKASAN UMUM', 'JUMLAH'],
    ['Total Pendaftar', total],
    ['Santri Putra (Laki-laki)', putra],
    ['Santri Putri (Perempuan)', putri],
    [],
    ['RINGKASAN STATUS', 'JUMLAH'],
    ['Menunggu', menunggu],
    ['Terverifikasi', terverifikasi],
    ['Diterima', diterima],
    ['Ditolak', ditolak],
    [],
    ['RINGKASAN PER PROGRAM', 'JUMLAH'],
    ...Array.from(programCounts.entries()).map(([prog, count]) => [prog, count]),
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 42 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  return wb;
}

export function buildExcelBlob(records: RegistrationRecord[]): { blob: Blob; filename: string } {
  const wb = buildExcelWorkbook(records);
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `Rekap_Santri_Darul_Falah_${stamp}.xlsx`;
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  return { blob, filename };
}

export function downloadExcelFile(records: RegistrationRecord[]): string {
  const { blob, filename } = buildExcelBlob(records);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
