import { ExternalLink } from 'lucide-react';
import { DAYAH_ASSETS, DAYAH_PROFILE } from '../data/defaultContent';
import { FACEBOOK_URL } from '../types/pesantren';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="w-full bg-[#06351E] text-[#E7F6EC] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5 mb-4">
              <img
                src={DAYAH_ASSETS.logoDayah}
                alt="Logo Dayah Darul Falah"
                className="w-11 h-11 object-contain bg-white rounded-lg p-1"
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-white leading-snug">
                  {DAYAH_PROFILE.name}
                </h2>
                <p className="text-xs text-[#F3D27A]">{DAYAH_PROFILE.foundation}</p>
              </div>
            </div>
            <p className="text-sm text-[#CDE8D6] leading-relaxed max-w-md">
              {DAYAH_PROFILE.addressLine}, {DAYAH_PROFILE.village}, {DAYAH_PROFILE.regency}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-white mb-4">Navigasi</h3>
            <ul className="space-y-2.5 text-sm text-[#CDE8D6]">
              <li><a href="#profil" className="hover:text-[#F3D27A] transition-colors">Profil Pesantren</a></li>
              <li><a href="#program" className="hover:text-[#F3D27A] transition-colors">Program Pendidikan</a></li>
              <li><a href="#jadwal" className="hover:text-[#F3D27A] transition-colors">Jadwal Harian</a></li>
              <li><a href="#galeri" className="hover:text-[#F3D27A] transition-colors">Galeri Kegiatan</a></li>
              <li><a href="#daftar" className="hover:text-[#F3D27A] transition-colors">Pendaftaran Santri Baru</a></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-white mb-4">Informasi &amp; Media Sosial</h3>
            <p className="text-sm text-[#CDE8D6] leading-relaxed mb-4">
              Ikuti kabar kegiatan pengajian, agenda pesantren, dan pengumuman pendaftaran melalui
              halaman Facebook resmi kami.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#199447] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Facebook Resmi Dayah</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 text-sm font-bold text-[#07341D] bg-[#E2B84A] hover:bg-[#ECC966] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Portal Admin
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A8CEB7]">
          <p>© {new Date().getFullYear()} {DAYAH_PROFILE.name}. Hak cipta dilindungi.</p>
          <p>Kampung Matang Ara Aceh · Kec. Manyak Payed · Kab. Aceh Tamiang</p>
        </div>
      </div>
    </footer>
  );
}
