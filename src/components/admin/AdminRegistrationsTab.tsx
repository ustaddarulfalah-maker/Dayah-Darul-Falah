import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { formatReadableFirestoreError } from '../../lib/firebase';
import {
  deleteRegistrationAdmin,
  submitSantriRegistration,
  updateRegistrationStatus,
} from '../../lib/firestoreService';
import {
  EDUCATION_LEVEL_OPTIONS,
  REGISTRATION_STATUS_OPTIONS,
  type Gender,
  type ProgramItem,
  type RegistrationInput,
  type RegistrationRecord,
  type RegistrationStatus,
} from '../../types/pesantren';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminRegistrationsTabProps {
  registrations: RegistrationRecord[];
  programs: ProgramItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onDownloadExcel: () => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

function StatusLabel({ status }: { status: RegistrationStatus }) {
  if (status === 'Diterima') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B6637]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Diterima</span>
      </span>
    );
  }
  if (status === 'Terverifikasi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Terverifikasi</span>
      </span>
    );
  }
  if (status === 'Ditolak') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>Ditolak</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>Menunggu</span>
    </span>
  );
}

function buildWhatsAppUrl(phone: string, nama: string, regNumber: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  const msg = encodeURIComponent(
    `Assalamu'alaikum Bapak/Ibu Wali dari ${nama} (${regNumber}). Kami dari panitia penerimaan santri baru Dayah Madinatuddiniyyah Darul Falah Al-Aziziyyah ingin mengonfirmasi data pendaftaran.`
  );
  return `https://wa.me/${digits}?text=${msg}`;
}

export function AdminRegistrationsTab({
  registrations,
  programs,
  loading,
  onRefresh,
  onDownloadExcel,
  onNotify,
}: AdminRegistrationsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | RegistrationStatus>('Semua');
  const [genderFilter, setGenderFilter] = useState<'Semua' | Gender>('Semua');
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);
  const [editStatus, setEditStatus] = useState<RegistrationStatus>('Menunggu');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<RegistrationRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState<RegistrationInput>({
    namaLengkap: '',
    jenisKelamin: 'Laki-laki',
    tempatLahir: '',
    tanggalLahir: '',
    nik: '',
    alamatLengkap: '',
    namaOrangTua: '',
    noHpWali: '',
    programPilihan: programs[0]?.title || 'Pendidikan Dayah Salafiyah (Kitab Kuning)',
    jenjangPendidikan: EDUCATION_LEVEL_OPTIONS[1],
    asalSekolah: '',
    riwayatKesehatan: '',
    motivasi: '',
  });
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return registrations.filter((r) => {
      if (statusFilter !== 'Semua' && r.status !== statusFilter) return false;
      if (genderFilter !== 'Semua' && r.jenisKelamin !== genderFilter) return false;
      if (!q) return true;
      return (
        r.namaLengkap.toLowerCase().includes(q) ||
        r.regNumber.toLowerCase().includes(q) ||
        r.namaOrangTua.toLowerCase().includes(q) ||
        r.asalSekolah.toLowerCase().includes(q) ||
        r.programPilihan.toLowerCase().includes(q)
      );
    });
  }, [registrations, searchTerm, statusFilter, genderFilter]);

  const openDetail = (record: RegistrationRecord) => {
    setSelected(record);
    setEditStatus(record.status);
    setEditNote(record.catatanAdmin);
  };

  const handleSaveStatus = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await updateRegistrationStatus(selected.id, editStatus, editNote);
      await onRefresh();
      setSelected(null);
      onNotify(`Status pendaftaran ${selected.namaLengkap} diperbarui ke ${editStatus}.`, 'success');
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteRegistrationAdmin(deleteTarget.id);
      await onRefresh();
      onNotify(`Data pendaftaran ${deleteTarget.namaLengkap} telah dihapus.`, 'success');
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleAddManual = async (e: FormEvent) => {
    e.preventDefault();
    if (addForm.namaLengkap.trim().length < 2 || addForm.noHpWali.trim().length < 8) {
      onNotify('Lengkapi nama calon santri dan nomor HP wali minimal 8 digit.', 'error');
      return;
    }
    setAdding(true);
    try {
      await submitSantriRegistration({
        ...addForm,
        nik: addForm.nik.replace(/\D/g, ''),
      });
      await onRefresh();
      setShowAddModal(false);
      setAddForm({
        namaLengkap: '',
        jenisKelamin: 'Laki-laki',
        tempatLahir: '',
        tanggalLahir: '',
        nik: '',
        alamatLengkap: '',
        namaOrangTua: '',
        noHpWali: '',
        programPilihan: programs[0]?.title || 'Pendidikan Dayah Salafiyah (Kitab Kuning)',
        jenjangPendidikan: EDUCATION_LEVEL_OPTIONS[1],
        asalSekolah: '',
        riwayatKesehatan: '',
        motivasi: '',
      });
      onNotify('Pendaftar baru berhasil ditambahkan.', 'success');
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setAdding(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm text-[#0A3C22] bg-white border border-[#95C7A7] rounded-lg focus:outline-none focus:border-[#0B6637]';

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#3D6650] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, no. daftar, wali..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#95C7A7] rounded-lg focus:outline-none focus:border-[#0B6637]"
            />
          </div>
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Semua' | RegistrationStatus)}
            className="px-3 py-2 text-sm bg-white border border-[#95C7A7] rounded-lg focus:outline-none focus:border-[#0B6637]"
          >
            <option value="Semua">Semua Status</option>
            {REGISTRATION_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter jenis kelamin"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as 'Semua' | Gender)}
            className="px-3 py-2 text-sm bg-white border border-[#95C7A7] rounded-lg focus:outline-none focus:border-[#0B6637]"
          >
            <option value="Semua">Putra &amp; Putri</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onDownloadExcel}
            disabled={registrations.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#0A3C22] bg-white border border-[#95C7A7] hover:border-[#0B6637] rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Excel</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Manual</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#A9D3B8] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#A9D3B8] bg-[#E8F5EC] text-xs font-semibold text-[#234734]">
                <th className="py-3 px-4 whitespace-nowrap">No. Daftar</th>
                <th className="py-3 px-4 whitespace-nowrap">Nama Santri</th>
                <th className="py-3 px-4 whitespace-nowrap">Program</th>
                <th className="py-3 px-4 whitespace-nowrap">Orang Tua / HP</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 whitespace-nowrap">Sheet</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5EDE0] text-sm">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="py-4 px-4">
                      <div className="h-4 bg-[#D5EDE0] rounded animate-pulse w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-4 text-center text-[#3D6650]">
                    {registrations.length === 0
                      ? 'Belum ada data pendaftaran santri baru. Pendaftar dari formulir website akan muncul otomatis di sini.'
                      : 'Tidak ada data yang cocok dengan pencarian atau filter.'}
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[#E8F5EC]/75 transition-colors">
                    <td className="py-3 px-4 font-mono-tabular text-xs font-medium text-[#0B6637] whitespace-nowrap">
                      {r.regNumber}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0A3C22] whitespace-nowrap">{r.namaLengkap}</p>
                      <p className="text-xs text-[#3D6650] whitespace-nowrap">
                        {r.jenisKelamin} · {r.asalSekolah}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#234734] max-w-[200px] truncate">{r.programPilihan}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="text-[#0A3C22]">{r.namaOrangTua}</p>
                      <p className="font-mono-tabular text-xs text-[#3D6650]">{r.noHpWali}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusLabel status={r.status} />
                    </td>
                    <td className="py-3 px-4 text-xs text-[#3D6650] whitespace-nowrap">
                      {r.syncedToSheet ? 'Tersinkron' : 'Belum'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetail(r)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#0B6637] hover:bg-[#D6F0DF] rounded-md transition-colors cursor-pointer"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(r)}
                          aria-label={`Hapus ${r.namaLengkap}`}
                          className="p-1.5 text-[#3D6650] hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail & Edit Status Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-[#074224]/55 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#A9D3B8] rounded-xl p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#A9D3B8] mb-5">
              <div>
                <p className="font-mono-tabular text-xs font-medium text-[#0B6637] mb-1">
                  {selected.regNumber}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0A3C22]">
                  {selected.namaLengkap}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail"
                className="p-1.5 text-[#3D6650] hover:text-[#0A3C22] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pb-6 border-b border-[#D5EDE0] mb-6">
              <div>
                <dt className="text-xs text-[#3D6650]">Jenis Kelamin</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">{selected.jenisKelamin}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">Tempat, Tanggal Lahir</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">
                  {selected.tempatLahir}, {selected.tanggalLahir}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">NIK</dt>
                <dd className="font-mono-tabular font-medium text-[#0A3C22] mt-0.5">
                  {selected.nik || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">Program Pilihan</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">{selected.programPilihan}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">Pendidikan Terakhir &amp; Asal Sekolah</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">
                  {selected.jenjangPendidikan} · {selected.asalSekolah}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">Orang Tua / Wali</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">
                  {selected.namaOrangTua} ·{' '}
                  <a
                    href={buildWhatsAppUrl(selected.noHpWali, selected.namaLengkap, selected.regNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#0B6637] hover:underline font-mono-tabular"
                  >
                    <span>{selected.noHpWali}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#3D6650]">Alamat Lengkap</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">{selected.alamatLengkap}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">Catatan Kesehatan</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">
                  {selected.riwayatKesehatan || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#3D6650]">Motivasi</dt>
                <dd className="font-medium text-[#0A3C22] mt-0.5">{selected.motivasi || '-'}</dd>
              </div>
            </dl>

            <form onSubmit={handleSaveStatus} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="editStatus" className="block text-sm font-medium text-[#0A3C22] mb-1">
                    Status Seleksi
                  </label>
                  <select
                    id="editStatus"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as RegistrationStatus)}
                    className={inputClass}
                  >
                    {REGISTRATION_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="editNote" className="block text-sm font-medium text-[#0A3C22] mb-1">
                    Catatan Panitia
                  </label>
                  <input
                    id="editNote"
                    type="text"
                    maxLength={300}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Contoh: Berkas KK sudah diterima"
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 text-sm font-medium text-[#0A3C22] bg-[#D5EDE0] hover:bg-[#BCE0C8] rounded-lg cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Walk-in Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setShowAddModal(false)}
            className="absolute inset-0 bg-[#074224]/55 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white border border-[#A9D3B8] rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#A9D3B8] mb-5">
              <h3 className="font-display text-xl font-bold text-[#0A3C22]">
                Tambah Pendaftar Manual
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Tutup form"
                className="p-1.5 text-[#3D6650] hover:text-[#0A3C22] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddManual} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234734] mb-1">Nama Lengkap *</label>
                  <input
                    required
                    value={addForm.namaLengkap}
                    onChange={(e) => setAddForm((p) => ({ ...p, namaLengkap: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">Jenis Kelamin</label>
                  <select
                    value={addForm.jenisKelamin}
                    onChange={(e) => setAddForm((p) => ({ ...p, jenisKelamin: e.target.value as Gender }))}
                    className={inputClass}
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">NIK (Opsional)</label>
                  <input
                    value={addForm.nik}
                    onChange={(e) => setAddForm((p) => ({ ...p, nik: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">Tempat Lahir *</label>
                  <input
                    required
                    value={addForm.tempatLahir}
                    onChange={(e) => setAddForm((p) => ({ ...p, tempatLahir: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">Tanggal Lahir *</label>
                  <input
                    required
                    type="date"
                    value={addForm.tanggalLahir}
                    onChange={(e) => setAddForm((p) => ({ ...p, tanggalLahir: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">Program *</label>
                  <select
                    value={addForm.programPilihan}
                    onChange={(e) => setAddForm((p) => ({ ...p, programPilihan: e.target.value }))}
                    className={inputClass}
                  >
                    {programs.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">Pendidikan Terakhir</label>
                  <select
                    value={addForm.jenjangPendidikan}
                    onChange={(e) => setAddForm((p) => ({ ...p, jenjangPendidikan: e.target.value }))}
                    className={inputClass}
                  >
                    {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234734] mb-1">Asal Sekolah *</label>
                  <input
                    required
                    value={addForm.asalSekolah}
                    onChange={(e) => setAddForm((p) => ({ ...p, asalSekolah: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">Nama Orang Tua / Wali *</label>
                  <input
                    required
                    value={addForm.namaOrangTua}
                    onChange={(e) => setAddForm((p) => ({ ...p, namaOrangTua: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234734] mb-1">No. HP / WhatsApp *</label>
                  <input
                    required
                    value={addForm.noHpWali}
                    onChange={(e) => setAddForm((p) => ({ ...p, noHpWali: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234734] mb-1">Alamat Lengkap *</label>
                  <input
                    required
                    value={addForm.alamatLengkap}
                    onChange={(e) => setAddForm((p) => ({ ...p, alamatLengkap: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-[#0A3C22] bg-[#D5EDE0] rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {adding ? 'Menyimpan...' : 'Simpan Pendaftar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Pendaftar?"
        description={
          deleteTarget
            ? `Data pendaftaran milik ${deleteTarget.namaLengkap} (${deleteTarget.regNumber}) akan dihapus permanen dari database.`
            : ''
        }
        confirmLabel="Hapus Permanen"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
