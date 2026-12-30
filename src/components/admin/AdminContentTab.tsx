import { Database, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PRESET_GALLERY_IMAGES } from '../../data/defaultContent';
import { formatReadableFirestoreError } from '../../lib/firebase';
import {
  deleteGalleryAdmin,
  deleteProgramAdmin,
  deleteScheduleAdmin,
  saveGalleryAdmin,
  saveProgramAdmin,
  saveScheduleAdmin,
  seedDefaultContentToFirestore,
} from '../../lib/firestoreService';
import type {
  GalleryCategory,
  GalleryItem,
  ProgramItem,
  ScheduleItem,
  SchedulePeriod,
} from '../../types/pesantren';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminContentTabProps {
  programs: ProgramItem[];
  schedules: ScheduleItem[];
  gallery: GalleryItem[];
  hasDbContent: boolean;
  onRefreshContent: () => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

type SubTab = 'programs' | 'schedules' | 'gallery';

export function AdminContentTab({
  programs,
  schedules,
  gallery,
  hasDbContent,
  onRefreshContent,
  onNotify,
}: AdminContentTabProps) {
  const [subTab, setSubTab] = useState<SubTab>('gallery');
  const [seeding, setSeeding] = useState(false);

  // Program form modal
  const [editingProgram, setEditingProgram] = useState<(Omit<ProgramItem, 'id'> & { id?: string }) | null>(null);
  // Schedule form modal
  const [editingSchedule, setEditingSchedule] = useState<(Omit<ScheduleItem, 'id'> & { id?: string }) | null>(null);
  // Gallery form modal
  const [editingGallery, setEditingGallery] = useState<(Omit<GalleryItem, 'id'> & { id?: string }) | null>(null);

  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    kind: SubTab;
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDefaultContentToFirestore();
      await onRefreshContent();
      onNotify('Konten awal Program, Jadwal, dan Galeri berhasil disimpan ke database.', 'success');
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProgram = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProgram) return;
    setSaving(true);
    try {
      await saveProgramAdmin(editingProgram);
      await onRefreshContent();
      setEditingProgram(null);
      onNotify('Program pendidikan berhasil disimpan.', 'success');
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSchedule) return;
    setSaving(true);
    try {
      await saveScheduleAdmin(editingSchedule);
      await onRefreshContent();
      setEditingSchedule(null);
      onNotify('Jadwal harian berhasil disimpan.', 'success');
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingGallery) return;
    if (
      !editingGallery.imageUrl.startsWith('/assets/') &&
      !editingGallery.imageUrl.startsWith('https://')
    ) {
      onNotify('URL foto harus diawali https:// atau pilih salah satu foto Dayah.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryAdmin(editingGallery);
      await onRefreshContent();
      setEditingGallery(null);
      onNotify('Foto galeri berhasil disimpan.', 'success');
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      if (deleteConfirm.kind === 'programs') await deleteProgramAdmin(deleteConfirm.id);
      if (deleteConfirm.kind === 'schedules') await deleteScheduleAdmin(deleteConfirm.id);
      if (deleteConfirm.kind === 'gallery') await deleteGalleryAdmin(deleteConfirm.id);
      await onRefreshContent();
      onNotify(`"${deleteConfirm.label}" berhasil dihapus.`, 'success');
      setDeleteConfirm(null);
    } catch (err) {
      onNotify(formatReadableFirestoreError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm text-[#0A3C22] bg-white border border-[#95C7A7] rounded-lg focus:outline-none focus:border-[#0B6637]';

  return (
    <div className="space-y-6">
      {!hasDbContent && (
        <div className="bg-[#D6F0DF] border border-[#8BC29E] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#0A3C22] mb-1">
              Aktifkan Pengeditan Konten di Database
            </h3>
            <p className="text-xs sm:text-sm text-[#234734]">
              Saat ini website menampilkan konten bawaan Dayah Darul Falah. Simpan konten awal ke
              database agar Anda dapat menambah, mengubah, atau menghapus item langsung dari sini.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Database className="w-4 h-4" />
            <span>{seeding ? 'Menyimpan...' : 'Simpan Konten Awal'}</span>
          </button>
        </div>
      )}

      {/* Sub-navigation + Add CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#CBE8D5] rounded-lg">
          {[
            { id: 'gallery' as SubTab, label: 'Galeri Kegiatan' },
            { id: 'programs' as SubTab, label: 'Program Pendidikan' },
            { id: 'schedules' as SubTab, label: 'Jadwal Harian' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                subTab === tab.id
                  ? 'bg-white text-[#0B6637] shadow-sm font-semibold'
                  : 'text-[#234734] hover:text-[#0A3C22]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === 'programs') {
              setEditingProgram({
                title: '',
                level: 'Semua Jenjang',
                duration: 'Reguler',
                description: '',
                focus: '',
                order: programs.length + 1,
              });
            } else if (subTab === 'schedules') {
              setEditingSchedule({
                time: '08.00 – 09.00',
                period: 'Subuh & Pagi',
                activity: '',
                detail: '',
                order: schedules.length + 1,
              });
            } else {
              setEditingGallery({
                title: '',
                category: 'Kegiatan',
                caption: '',
                imageUrl: PRESET_GALLERY_IMAGES[0].url,
                dateLabel: 'Dokumentasi',
                order: gallery.length + 1,
              });
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Baru</span>
        </button>
      </div>

      {/* Lists */}
      {subTab === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#A9D3B8] rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-[#D5EDE0] overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#3D6650] mb-1">
                    {item.category} · {item.dateLabel}
                  </p>
                  <h4 className="font-semibold text-[#0A3C22] text-sm mb-1">{item.title}</h4>
                  <p className="text-xs text-[#234734] line-clamp-2">{item.caption}</p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-[#D5EDE0] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setEditingGallery({ ...item })}
                  className="text-xs font-semibold text-[#0B6637] hover:underline cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({ kind: 'gallery', id: item.id, label: item.title })
                  }
                  aria-label={`Hapus ${item.title}`}
                  className="p-1 text-[#3D6650] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'programs' && (
        <div className="bg-white border border-[#A9D3B8] rounded-xl divide-y divide-[#D5EDE0]">
          {programs.map((item) => (
            <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#3D6650] mb-0.5">
                  Urutan {item.order} · {item.level} · {item.duration}
                </p>
                <h4 className="font-semibold text-[#0A3C22]">{item.title}</h4>
                <p className="text-sm text-[#234734] mt-1">{item.description}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingProgram({ ...item })}
                  className="px-3 py-1.5 text-xs font-semibold text-[#0B6637] hover:bg-[#D6F0DF] rounded-md cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({ kind: 'programs', id: item.id, label: item.title })
                  }
                  aria-label={`Hapus ${item.title}`}
                  className="p-1.5 text-[#3D6650] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'schedules' && (
        <div className="bg-white border border-[#A9D3B8] rounded-xl divide-y divide-[#D5EDE0]">
          {schedules.map((item) => (
            <div key={item.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
                <span className="font-mono-tabular text-xs font-medium text-[#0B6637] w-28 shrink-0">
                  {item.time}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-[#0A3C22]">{item.activity}</h4>
                  <p className="text-xs text-[#3D6650]">
                    {item.period} · {item.detail}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingSchedule({ ...item })}
                  className="px-3 py-1.5 text-xs font-semibold text-[#0B6637] hover:bg-[#D6F0DF] rounded-md cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({ kind: 'schedules', id: item.id, label: item.activity })
                  }
                  aria-label={`Hapus ${item.activity}`}
                  className="p-1.5 text-[#3D6650] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Program Edit Modal */}
      {editingProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div onClick={() => setEditingProgram(null)} className="absolute inset-0 bg-[#074224]/55" />
          <form
            onSubmit={handleSaveProgram}
            className="relative z-10 w-full max-w-lg bg-white border border-[#A9D3B8] rounded-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#A9D3B8]">
              <h3 className="font-display text-xl font-bold text-[#0A3C22]">
                {editingProgram.id ? 'Edit Program' : 'Tambah Program'}
              </h3>
              <button type="button" onClick={() => setEditingProgram(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5 text-[#3D6650]" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Nama Program</label>
              <input
                required
                maxLength={100}
                value={editingProgram.title}
                onChange={(e) => setEditingProgram((p) => (p ? { ...p, title: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Jenjang</label>
                <input
                  required
                  value={editingProgram.level}
                  onChange={(e) => setEditingProgram((p) => (p ? { ...p, level: e.target.value } : p))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Durasi</label>
                <input
                  required
                  value={editingProgram.duration}
                  onChange={(e) => setEditingProgram((p) => (p ? { ...p, duration: e.target.value } : p))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Urutan</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={editingProgram.order}
                  onChange={(e) => setEditingProgram((p) => (p ? { ...p, order: Number(e.target.value) } : p))}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Deskripsi</label>
              <textarea
                required
                rows={3}
                maxLength={400}
                value={editingProgram.description}
                onChange={(e) => setEditingProgram((p) => (p ? { ...p, description: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Materi Utama</label>
              <input
                required
                maxLength={240}
                value={editingProgram.focus}
                onChange={(e) => setEditingProgram((p) => (p ? { ...p, focus: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingProgram(null)} className="px-4 py-2 text-sm bg-[#D5EDE0] rounded-lg cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#0B6637] rounded-lg cursor-pointer disabled:opacity-60">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Schedule Edit Modal */}
      {editingSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div onClick={() => setEditingSchedule(null)} className="absolute inset-0 bg-[#074224]/55" />
          <form
            onSubmit={handleSaveSchedule}
            className="relative z-10 w-full max-w-lg bg-white border border-[#A9D3B8] rounded-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#A9D3B8]">
              <h3 className="font-display text-xl font-bold text-[#0A3C22]">
                {editingSchedule.id ? 'Edit Jadwal Harian' : 'Tambah Jadwal Harian'}
              </h3>
              <button type="button" onClick={() => setEditingSchedule(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5 text-[#3D6650]" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Jam</label>
                <input
                  required
                  value={editingSchedule.time}
                  onChange={(e) => setEditingSchedule((p) => (p ? { ...p, time: e.target.value } : p))}
                  placeholder="04.30 – 05.30"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Waktu</label>
                <select
                  value={editingSchedule.period}
                  onChange={(e) =>
                    setEditingSchedule((p) => (p ? { ...p, period: e.target.value as SchedulePeriod } : p))
                  }
                  className={inputClass}
                >
                  <option value="Subuh & Pagi">Subuh &amp; Pagi</option>
                  <option value="Siang">Siang</option>
                  <option value="Sore">Sore</option>
                  <option value="Malam">Malam</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Urutan</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={editingSchedule.order}
                  onChange={(e) => setEditingSchedule((p) => (p ? { ...p, order: Number(e.target.value) } : p))}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Kegiatan</label>
              <input
                required
                maxLength={120}
                value={editingSchedule.activity}
                onChange={(e) => setEditingSchedule((p) => (p ? { ...p, activity: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Keterangan</label>
              <textarea
                required
                rows={2}
                maxLength={240}
                value={editingSchedule.detail}
                onChange={(e) => setEditingSchedule((p) => (p ? { ...p, detail: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingSchedule(null)} className="px-4 py-2 text-sm bg-[#D5EDE0] rounded-lg cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#0B6637] rounded-lg cursor-pointer disabled:opacity-60">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Gallery Edit Modal */}
      {editingGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div onClick={() => setEditingGallery(null)} className="absolute inset-0 bg-[#074224]/55" />
          <form
            onSubmit={handleSaveGallery}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-[#A9D3B8] rounded-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#A9D3B8]">
              <h3 className="font-display text-xl font-bold text-[#0A3C22]">
                {editingGallery.id ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}
              </h3>
              <button type="button" onClick={() => setEditingGallery(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5 text-[#3D6650]" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Judul Foto</label>
              <input
                required
                maxLength={100}
                value={editingGallery.title}
                onChange={(e) => setEditingGallery((p) => (p ? { ...p, title: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Kategori</label>
                <select
                  value={editingGallery.category}
                  onChange={(e) =>
                    setEditingGallery((p) => (p ? { ...p, category: e.target.value as GalleryCategory } : p))
                  }
                  className={inputClass}
                >
                  <option value="Fasilitas">Fasilitas</option>
                  <option value="Kegiatan">Kegiatan</option>
                  <option value="Kebersamaan">Kebersamaan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Label Waktu</label>
                <input
                  required
                  value={editingGallery.dateLabel}
                  onChange={(e) => setEditingGallery((p) => (p ? { ...p, dateLabel: e.target.value } : p))}
                  placeholder="Dokumentasi"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234734] mb-1">Urutan</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={editingGallery.order}
                  onChange={(e) => setEditingGallery((p) => (p ? { ...p, order: Number(e.target.value) } : p))}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Pilih Foto Dayah</label>
              <div className="grid grid-cols-3 gap-2 mb-2">
                {PRESET_GALLERY_IMAGES.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setEditingGallery((p) => (p ? { ...p, imageUrl: img.url } : p))}
                    className={`rounded-lg overflow-hidden border-2 transition-colors cursor-pointer aspect-[4/3] ${
                      editingGallery.imageUrl === img.url ? 'border-[#0B6637]' : 'border-transparent'
                    }`}
                  >
                    <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <input
                required
                placeholder="Atau tempel URL foto https://..."
                value={editingGallery.imageUrl}
                onChange={(e) => setEditingGallery((p) => (p ? { ...p, imageUrl: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234734] mb-1">Keterangan Foto</label>
              <textarea
                required
                rows={2}
                maxLength={280}
                value={editingGallery.caption}
                onChange={(e) => setEditingGallery((p) => (p ? { ...p, caption: e.target.value } : p))}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingGallery(null)} className="px-4 py-2 text-sm bg-[#D5EDE0] rounded-lg cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#0B6637] rounded-lg cursor-pointer disabled:opacity-60">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteConfirm)}
        title="Hapus Konten?"
        description={
          deleteConfirm
            ? `"${deleteConfirm.label}" akan dihapus dari halaman website Dayah Darul Falah.`
            : ''
        }
        confirmLabel="Hapus"
        danger
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  );
}
