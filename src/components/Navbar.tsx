import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DAYAH_ASSETS } from '../data/defaultContent';

interface NavbarProps {
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#profil', label: 'Profil' },
  { href: '#program', label: 'Program' },
  { href: '#jadwal', label: 'Jadwal' },
  { href: '#galeri', label: 'Galeri' },
  { href: '#daftar', label: 'Daftar' },
];

export function Navbar({ onOpenAdmin }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-200 ${
        scrolled
          ? 'bg-[#084C29]/95 backdrop-blur-md border-white/15 shadow-sm'
          : 'bg-[#0A5C32] border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <a
          href="#beranda"
          className="flex items-center gap-2.5 text-white hover:text-[#F3D27A] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src={DAYAH_ASSETS.logoDayah}
            alt="Logo Dayah Darul Falah"
            className="w-8 h-8 object-contain bg-white rounded-md p-0.5 shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="font-display text-sm sm:text-base lg:text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
            YAYASAN DARUL FALAH AL-AZIZIYAH
          </span>
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#E7F6EC]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#F3D27A] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-[#E2B84A] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-bold text-[#07341D] bg-[#E2B84A] hover:bg-[#ECC966] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D27A]"
          >
            Portal Admin
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#084C29] border-t border-white/15 px-5 py-4"
          >
            <nav className="flex flex-col gap-1 mb-4">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-2 text-base font-medium text-white hover:text-[#F3D27A] hover:bg-white/10 rounded-lg transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full py-2.5 px-4 text-sm font-bold text-[#07341D] bg-[#E2B84A] hover:bg-[#ECC966] rounded-lg transition-colors cursor-pointer"
            >
              Portal Admin
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
