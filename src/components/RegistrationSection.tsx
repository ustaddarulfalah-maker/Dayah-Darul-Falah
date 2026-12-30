import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Printer } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { DAYAH_PROFILE } from '../data/defaultContent';
import { formatReadableFirestoreError } from '../lib/firebase';
import { submitSantriRegistration } from '../lib/firestoreService';
import {
  EDUCATION_LEVEL_OPTIONS,
  FACEBOOK_URL,
  type Gender,
  type ProgramItem,
  type RegistrationInput,
} from '../types/pesantren';

interface RegistrationSectionProps {
  programs: ProgramItem[];
}

const INITIAL_FORM = (defaultProgram: string): RegistrationInput => ({
  namaLengkap: '',
  jenisKelamin: 'Laki-laki',
  tempatLahir: '',
  tanggalLahir: '',
  nik: '',
  alamatLengkap: '',
  namaOrangTua: '',
  noHpWali: '',
  programPilihan: defaultProgram,
  jenjangPendidikan: EDUCATION_LEVEL_OPTIONS[1],
  asalSekolah: '',
  riwayatKesehatan: '',
  motivasi: '',
});

export function RegistrationSection({ programs }: RegistrationSectionProps) {
  const defaultProgram = programs[0]?.title || 'Pendidikan Dayah Salafiyah (Kitab Kuning)';
  const [form, setForm] = useState<RegistrationInput>(() => INITIAL_FORM(defaultProgram));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    regNumber: string;
    data: RegistrationInput;
    submittedAt: string;
  } | null>(null);

  const updateField = <K extends keyof RegistrationInput>(key: K, value: RegistrationInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg(null);
  };

  const validate = (): string | null => {
    if (form.namaLengkap.trim().length < 2) return 'Nama lengkap calon santri wajib diisi.';
    if (form.tempatLahir.trim().length < 2) return 'Tempat lahir wajib diisi.';
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(form.tanggalLahir))
      return 'Tanggal lahir belum diisi dengan benar.';
    const cleanNik = form.nik.replace(/\D/g, '');
    if (cleanNik.length > 0 && cleanNik.length !== 16)
      return 'NIK harus terdiri dari 16 digit angka (atau kosongkan jika belum ada).';
    if (form.alamatLengkap.trim().length < 5) return 'Alamat lengkap wajib diisi.';
    if (form.namaOrangTua.trim().length < 2) return 'Nama orang tua / wali wajib diisi.';
    if (!/^[0-9+\-\s]{8,24}$/.test(form.noHpWali.trim()))
      return 'Nomor HP / WhatsApp wali tidak valid (minimal 8 digit).';
    if (form.asalSekolah.trim().length < 2) return 'Asal sekolah wajib diisi.';
    if (!form.programPilihan) return 'Silakan pilih program pendidikan.';
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const { regNumber } = await submitSantriRegistration({
        ...form,
        nik: form.nik.replace(/\D/g, ''),
      });
      setReceipt({
        regNumber,
        data: { ...form },
        submittedAt: new Intl.DateTimeFormat('id-ID', {
          dateStyle: 'long',
          timeStyle: 'short',
        }).format(new Date()),
      });
    } catch (err) {
      setErrorMsg(formatReadableFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    setForm(INITIAL_FORM(defaultProgram));
    setErrorMsg(null);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm text-[#0D2B1B] bg-[#F5FBF7] border border-[#9ECAA9] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B6637] focus:ring-2 focus:ring-[#15803D]/20 transition-colors placeholder:text-[#668A76]';
  const labelClass = 'block text-sm font-semibold text-[#0A3C22] mb-1.5';

  return (
    <section
      id="daftar"
      className="w-full py-20 sm:py-24 bg-gradient-to-br from-[#0B6838] via-[#09532D] to-[#063B20] text-white"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Context & Requirements Column */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-sm font-bold text-[#F3D27A] mb-2">Penerimaan Santri Baru</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight [text-wrap:balance] mb-4">
                Formulir Pendaftaran Online
              </h2>
              <p className="text-sm sm:text-base text-[#DCF1E3] leading-relaxed">
                Data pendaftaran santri baru langsung tersimpan ke sistem panitia Dayah Darul Falah
                Al-Aziziyyah untuk diverifikasi dan direkap ke dalam Excel serta Google Drive.
              </p>
            </div>

            <div className="pt-6 border-t border-white/20 space-y-4">
              <h3 className="text-sm font-bold text-white">Alur Pendaftaran</h3>
              <ol className="space-y-3 text-sm text-[#DCF1E3]">
                <li className="flex gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#F3D27A] pt-0.5">01</span>
                  <span>Isi formulir data diri calon santri dan wali secara lengkap.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#F3D27A] pt-0.5">02</span>
                  <span>Simpan atau cetak Nomor Pendaftaran yang muncul setelah kirim.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#F3D27A] pt-0.5">03</span>
                  <span>Panitia akan memverifikasi data dan menghubungi nomor WhatsApp wali.</span>
                </li>
              </ol>
            </div>

            <div className="pt-6 border-t border-white/20">
              <p className="text-xs font-medium text-[#BFE5CB] mb-1">
                Berkas yang disiapkan saat daftar ulang
              </p>
              <p className="text-sm text-[#DCF1E3] leading-relaxed">
                Fotokopi Kartu Keluarga (KK), Akta Kelahiran, Ijazah terakhir, serta pas foto terbaru.
              </p>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-bold text-[#F3D27A] hover:underline"
              >
                <span>Ikuti informasi terbaru di Facebook Dayah</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Form / Confirmation Column */}
          <div className="lg:col-span-8">
            {receipt ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white text-[#0D2B1B] border border-[#9ED1B0] rounded-xl p-6 sm:p-10 shadow-xl"
              >
                <div className="flex items-start gap-4 pb-6 border-b border-[#D6EADF]">
                  <CheckCircle2 className="w-8 h-8 text-[#15803D] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#0A5C32] mb-1">
                      Pendaftaran Berhasil Diterima
                    </h3>
                    <p className="text-sm text-[#2B523E]">
                      Alhamdulillah, data calon santri telah tersimpan. Simpan nomor pendaftaran di
                      bawah ini untuk keperluan konfirmasi kepada panitia.
                    </p>
                  </div>
                </div>

                <div className="py-6 grid grid-cols-1 sm:grid-cols-2 gap-5 border-b border-[#D6EADF]">
                  <div>
                    <p className="text-xs text-[#426B55] mb-1">Nomor Pendaftaran</p>
                    <p className="font-mono-tabular text-xl font-semibold text-[#0B6637]">
                      {receipt.regNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#426B55] mb-1">Waktu Pengiriman</p>
                    <p className="text-sm font-semibold text-[#0D2B1B]">{receipt.submittedAt}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#426B55] mb-1">Nama Calon Santri</p>
                    <p className="text-sm font-semibold text-[#0D2B1B]">{receipt.data.namaLengkap}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#426B55] mb-1">Program Pilihan</p>
                    <p className="text-sm font-semibold text-[#0D2B1B]">{receipt.data.programPilihan}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#426B55] mb-1">Orang Tua / Wali</p>
                    <p className="text-sm font-semibold text-[#0D2B1B]">{receipt.data.namaOrangTua}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#426B55] mb-1">Nomor WhatsApp Wali</p>
                    <p className="text-sm font-semibold text-[#0D2B1B] font-mono-tabular">
                      {receipt.data.noHpWali}
                    </p>
                  </div>
                </div>

                <div className="pt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Bukti</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-2.5 text-sm font-semibold text-[#0A3C22] bg-[#E8F5EC] border border-[#9ECAA9] hover:bg-[#D5EDE0] rounded-lg transition-colors cursor-pointer"
                  >
                    Daftarkan Santri Lain
                  </button>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-white text-[#0D2B1B] border border-[#9ED1B0] rounded-xl p-6 sm:p-8 space-y-6 shadow-xl shadow-[#052917]/30"
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D6EADF]">
                  <h3 className="text-base font-bold text-[#0A5C32]">
                    Data Calon Santri Baru — T.A. {DAYAH_PROFILE.academicYear}
                  </h3>
                  <span className="text-xs font-medium text-[#426B55]">Tanda * wajib diisi</span>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label htmlFor="namaLengkap" className={labelClass}>
                      Nama Lengkap Calon Santri *
                    </label>
                    <input
                      id="namaLengkap"
                      type="text"
                      required
                      maxLength={120}
                      value={form.namaLengkap}
                      onChange={(e) => updateField('namaLengkap', e.target.value)}
                      placeholder="Contoh: Muhammad Rizki"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Jenis Kelamin *</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Laki-laki', 'Perempuan'] as Gender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => updateField('jenisKelamin', g)}
                          className={`py-2.5 px-3 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                            form.jenisKelamin === g
                              ? 'bg-[#0B6637] text-white border-[#0B6637]'
                              : 'bg-[#F5FBF7] text-[#2B523E] border-[#9ECAA9] hover:border-[#0B6637]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="nik" className={labelClass}>
                      NIK (Opsional, 16 digit)
                    </label>
                    <input
                      id="nik"
                      type="text"
                      inputMode="numeric"
                      maxLength={20}
                      value={form.nik}
                      onChange={(e) => updateField('nik', e.target.value)}
                      placeholder="1116xxxxxxxxxxxx"
                      className={`${inputClass} font-mono-tabular`}
                    />
                  </div>

                  <div>
                    <label htmlFor="tempatLahir" className={labelClass}>
                      Tempat Lahir *
                    </label>
                    <input
                      id="tempatLahir"
                      type="text"
                      required
                      maxLength={80}
                      value={form.tempatLahir}
                      onChange={(e) => updateField('tempatLahir', e.target.value)}
                      placeholder="Contoh: Aceh Tamiang"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="tanggalLahir" className={labelClass}>
                      Tanggal Lahir *
                    </label>
                    <input
                      id="tanggalLahir"
                      type="date"
                      required
                      value={form.tanggalLahir}
                      onChange={(e) => updateField('tanggalLahir', e.target.value)}
                      className={`${inputClass} font-mono-tabular`}
                    />
                  </div>

                  <div>
                    <label htmlFor="programPilihan" className={labelClass}>
                      Program Pendidikan Pilihan *
                    </label>
                    <select
                      id="programPilihan"
                      value={form.programPilihan}
                      onChange={(e) => updateField('programPilihan', e.target.value)}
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
                    <label htmlFor="jenjangPendidikan" className={labelClass}>
                      Pendidikan Terakhir *
                    </label>
                    <select
                      id="jenjangPendidikan"
                      value={form.jenjangPendidikan}
                      onChange={(e) => updateField('jenjangPendidikan', e.target.value)}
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
                    <label htmlFor="asalSekolah" className={labelClass}>
                      Asal Sekolah *
                    </label>
                    <input
                      id="asalSekolah"
                      type="text"
                      required
                      maxLength={120}
                      value={form.asalSekolah}
                      onChange={(e) => updateField('asalSekolah', e.target.value)}
                      placeholder="Contoh: SD Negeri 1 Matang Ara Aceh"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="namaOrangTua" className={labelClass}>
                      Nama Orang Tua / Wali *
                    </label>
                    <input
                      id="namaOrangTua"
                      type="text"
                      required
                      maxLength={120}
                      value={form.namaOrangTua}
                      onChange={(e) => updateField('namaOrangTua', e.target.value)}
                      placeholder="Nama lengkap ayah, ibu, atau wali"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="noHpWali" className={labelClass}>
                      No. HP / WhatsApp Wali *
                    </label>
                    <input
                      id="noHpWali"
                      type="tel"
                      required
                      maxLength={24}
                      value={form.noHpWali}
                      onChange={(e) => updateField('noHpWali', e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className={`${inputClass} font-mono-tabular`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="alamatLengkap" className={labelClass}>
                      Alamat Lengkap *
                    </label>
                    <textarea
                      id="alamatLengkap"
                      required
                      rows={2}
                      maxLength={300}
                      value={form.alamatLengkap}
                      onChange={(e) => updateField('alamatLengkap', e.target.value)}
                      placeholder="Dusun, Kampung/Desa, Kecamatan, Kabupaten"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="riwayatKesehatan" className={labelClass}>
                      Catatan Kesehatan (Opsional)
                    </label>
                    <input
                      id="riwayatKesehatan"
                      type="text"
                      maxLength={250}
                      value={form.riwayatKesehatan}
                      onChange={(e) => updateField('riwayatKesehatan', e.target.value)}
                      placeholder="Alergi atau riwayat penyakit khusus"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="motivasi" className={labelClass}>
                      Harapan / Motivasi (Opsional)
                    </label>
                    <input
                      id="motivasi"
                      type="text"
                      maxLength={400}
                      value={form.motivasi}
                      onChange={(e) => updateField('motivasi', e.target.value)}
                      placeholder="Contoh: Ingin menghafal Al-Qur’an dan mendalami fiqih"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#D6EADF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#426B55]">
                    Dengan mengirim formulir, data akan digunakan hanya untuk keperluan administrasi
                    penerimaan santri baru.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 text-sm font-bold text-white bg-[#15803D] hover:bg-[#0E6A31] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 shadow-sm"
                  >
                    {submitting ? 'Mengirim Data...' : 'Kirim Pendaftaran'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
