import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { DAYAH_ASSETS, DAYAH_PROFILE } from '../data/defaultContent';

export function HeroSection() {
  return (
    <section
      id="beranda"
      className="w-full bg-gradient-to-br from-[#0F7B42] via-[#0B5D33] to-[#063A20] text-white pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-[#0A4A29]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="flex items-center gap-3 text-sm text-[#CBEAD5] mb-5 font-medium">
              <span>{DAYAH_PROFILE.foundation}</span>
              <span aria-hidden="true" className="text-[#E2B84A]">·</span>
              <span>Aceh Tamiang</span>
            </div>

            <h1 className="font-display font-bold text-white tracking-tight leading-[1.12] text-[clamp(2.2rem,3.9vw,3.6rem)] [text-wrap:balance] mb-5">
              Dayah Darul Falah Al-Aziziyyah
            </h1>

            <p className="text-base sm:text-lg text-[#E4F4E9] leading-relaxed max-w-xl mb-8">
              Lembaga pendidikan Islam tradisional di Kampung Matang Ara Aceh, Kec. Manyak Payed,
              yang membina santri melalui kajian kitab kuning, tahfizh Al-Qur’an, serta pembiasaan
              ibadah dan akhlakul karimah.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-10">
              <a
                href="#daftar"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-[#07341D] bg-[#E2B84A] hover:bg-[#ECC966] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D27A]"
              >
                <span>Daftar Santri Baru</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#program"
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white border border-white/35 hover:border-[#F3D27A] hover:text-[#F3D27A] bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Program Pendidikan
              </a>
            </div>

            {/* Emblem */}
            <div className="flex items-center gap-4 pt-6 border-t border-white/20">
              <img
                src={DAYAH_ASSETS.logoDayah}
                alt="Logo resmi Dayah Darul Falah Al-Aziziyyah"
                className="h-14 w-14 object-contain bg-white rounded-lg p-1.5 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="text-xs sm:text-sm text-[#D6EEE0] leading-snug">
                <p className="font-semibold text-white">
                  Penerimaan Santri Baru {DAYAH_PROFILE.academicYear}
                </p>
                <p>Formulir online terbuka bagi santri putra dan putri.</p>
              </div>
            </div>
          </motion.div>

          {/* Right Media Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <figure className="relative w-full overflow-hidden rounded-xl border-2 border-white/25 bg-[#06351E] min-h-[300px] sm:min-h-[420px] lg:h-full shadow-2xl shadow-[#052917]/40">
              <img
                src={DAYAH_ASSETS.gerbangUtama}
                alt="Gerbang utama dan papan nama Dayah Madinatuddiniyyah Darul Falah Al-Aziziyyah"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06351E]/95 via-[#06351E]/60 to-transparent p-5 sm:p-6 pt-16 text-white">
                <p className="text-xs text-[#F3D27A] font-medium mb-1">Kompleks Utama Pesantren</p>
                <p className="text-sm sm:text-base font-semibold leading-snug">
                  {DAYAH_PROFILE.addressLine}, {DAYAH_PROFILE.village}
                </p>
              </figcaption>
            </figure>
          </motion.div>
        </div>

        {/* Full-width 4-Column Grounding Info Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-white/20">
          <div>
            <p className="text-xs font-medium text-[#BFE5CB] mb-1">Alamat Lengkap</p>
            <p className="text-sm font-semibold text-white">{DAYAH_PROFILE.village}</p>
            <p className="text-xs text-[#CBEAD5] mt-0.5">{DAYAH_PROFILE.regency}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#BFE5CB] mb-1">Naungan Lembaga</p>
            <p className="text-sm font-semibold text-white">{DAYAH_PROFILE.foundation}</p>
            <p className="text-xs text-[#CBEAD5] mt-0.5">Manhaj Ahlussunnah wal Jama’ah</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#BFE5CB] mb-1">Jalur Pendidikan</p>
            <p className="text-sm font-semibold text-white">Tahfizh &amp; Kitab Kuning</p>
            <p className="text-xs text-[#CBEAD5] mt-0.5">Santri Mukim dan Non-Mukim</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#BFE5CB] mb-1">Tahun Ajaran</p>
            <p className="text-sm font-semibold text-[#F3D27A] font-mono-tabular">
              {DAYAH_PROFILE.academicYear}
            </p>
            <p className="text-xs text-[#CBEAD5] mt-0.5">Rekap otomatis Excel &amp; Google Drive</p>
          </div>
        </div>
      </div>
    </section>
  );
}
