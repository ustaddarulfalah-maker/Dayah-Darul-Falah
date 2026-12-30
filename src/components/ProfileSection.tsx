import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DAYAH_ASSETS, DAYAH_PROFILE } from '../data/defaultContent';

const PROFILE_SLIDES = [
  {
    src: DAYAH_ASSETS.baleeHalaman,
    alt: 'Balee pengajian dan halaman utama Dayah Darul Falah Al-Aziziyyah',
    title: 'Balee Pengajian & Halaman Dayah',
    subtitle: 'Matang Ara Aceh · Manyak Payed',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2025-06-10_at_14.29.54_abf68725.jpeg',
    alt: 'Halaman tengah dan bangunan asrama Dayah Darul Falah Al-Aziziyyah',
    title: 'Halaman Tengah & Kompleks Asrama',
    subtitle: 'Jalur utama antar balee dan ruang santri',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2025-06-10_at_14.30.07__1__4ea65f81.jpeg',
    alt: 'Suasana asri halaman hijau dan balee kayu Dayah Darul Falah',
    title: 'Lingkungan Asri & Balee Pengajian',
    subtitle: 'Halaman hijau untuk kegiatan santri',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2025-06-10_at_14.30.08__1__00ebc36b.jpeg',
    alt: 'Pemandangan sisi halaman, musholla, dan balee santri Dayah Darul Falah',
    title: 'Area Musholla & Balee Santri',
    subtitle: 'Suasana tenang kompleks pesantren',
  },
];

export function ProfileSection() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = (nextIdx: number, dir?: number) => {
    const total = PROFILE_SLIDES.length;
    const normalized = (nextIdx + total) % total;
    setDirection(dir ?? (normalized > slideIndex ? 1 : -1));
    setSlideIndex(normalized);
  };

  const prevSlide = () => goTo(slideIndex - 1, -1);
  const nextSlide = () => goTo(slideIndex + 1, 1);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlideIndex((prev) => (prev + 1) % PROFILE_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = PROFILE_SLIDES[slideIndex];

  return (
    <section id="profil" className="w-full py-20 sm:py-24 bg-[#E8F5EC] border-b border-[#B5D9C2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Text Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-sm font-bold text-[#0E7A42] mb-2">Profil Pesantren</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A3C22] tracking-tight leading-tight [text-wrap:balance] mb-5">
              Menjaga Tradisi Keilmuan Dayah di Aceh Tamiang
            </h2>
            <p className="text-base text-[#234734] leading-relaxed mb-5">
              Berdiri di bawah naungan{' '}
              <strong className="font-semibold text-[#0A3C22]">{DAYAH_PROFILE.foundation}</strong>,
              Dayah Madinatuddiniyyah Darul Falah Al-Aziziyyah hadir sebagai ruang belajar agama
              yang tenang, bersahaja, dan dekat dengan masyarakat.
            </p>
            <p className="text-base text-[#234734] leading-relaxed mb-8">
              Setiap santri dibimbing untuk menguasai dasar bacaan Al-Qur’an, memahami kitab kuning
              secara bertahap, serta membiasakan kedisiplinan ibadah berjamaah, gotong royong, dan
              tata krama kepada orang tua maupun guru.
            </p>

            {/* Visi & Misi structured cleanly on emerald-tinted canvas */}
            <div className="space-y-6 pt-6 border-t border-[#A9D1B7]">
              <div>
                <h3 className="text-sm font-bold text-[#0B6637] mb-1.5">Visi</h3>
                <p className="text-sm text-[#234734] leading-relaxed">
                  Melahirkan generasi santri yang bertakwa, berakhlak mulia, berilmu mendalam dalam
                  tradisi Ahlussunnah wal Jama’ah, dan bermanfaat bagi masyarakat.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B6637] mb-2">Fokus Pembinaan</h3>
                <ul className="space-y-2 text-sm text-[#234734]">
                  <li className="pb-2 border-b border-[#BFE0CA]">
                    Pengajaran kitab kuning bermanhaj Syafi’iyyah dari tingkat dasar hingga lanjut.
                  </li>
                  <li className="pb-2 border-b border-[#BFE0CA]">
                    Pembinaan tahsin dan hafalan Al-Qur’an dengan bimbingan harian.
                  </li>
                  <li>
                    Penanaman kemandirian, adab pesantren, dan semangat pengabdian sosial.
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>

          {/* Right Media Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            {/* Interactive Carousel / Slider */}
            <figure
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              className="sm:col-span-2 overflow-hidden rounded-xl border border-[#A5CFAF] bg-white shadow-sm"
            >
              <div
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#06351E] select-none touch-pan-y"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                  const delta = endX - touchStartX.current;
                  touchStartX.current = null;
                  if (delta > 45) prevSlide();
                  if (delta < -45) nextSlide();
                }}
              >
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                  <motion.img
                    key={currentSlide.src}
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    custom={direction}
                    initial={{ opacity: 0, x: direction > 0 ? 48 : -48 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction > 0 ? -48 : 48 }}
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover absolute inset-0"
                  />
                </AnimatePresence>

                {/* Prev / Next Buttons */}
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#06351E]/75 hover:bg-[#0B6637] text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F3D27A]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#06351E]/75 hover:bg-[#0B6637] text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F3D27A]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <figcaption className="px-5 py-3.5 bg-[#0A5C32] text-white flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold block sm:inline">{currentSlide.title}</span>
                  <span className="text-[#CBEAD5] sm:ml-2">{currentSlide.subtitle}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih slide foto">
                    {PROFILE_SLIDES.map((slide, idx) => (
                      <button
                        key={slide.src}
                        type="button"
                        role="tab"
                        aria-selected={idx === slideIndex}
                        aria-label={`Tampilkan foto ${idx + 1}: ${slide.title}`}
                        onClick={() => goTo(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === slideIndex
                            ? 'w-5 bg-[#E2B84A]'
                            : 'w-2 bg-white/40 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#CBEAD5]">
                    {slideIndex + 1} / {PROFILE_SLIDES.length}
                  </span>
                </div>
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-xl border border-[#A5CFAF] bg-white shadow-sm">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={DAYAH_ASSETS.musholla}
                  alt="Musholla Dayah Darul Falah Al-Aziziyyah"
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <figcaption className="px-4 py-3 bg-[#0A5C32] text-xs text-[#CBEAD5]">
                <span className="font-semibold text-white block mb-0.5">Musholla Pesantren</span>
                <span>Pusat shalat berjamaah &amp; zikir santri</span>
              </figcaption>
            </figure>

            {/* Logo Identity Panel */}
            <div className="rounded-xl border border-[#8BC29E] bg-white p-6 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-center gap-5 py-4">
                <div className="flex flex-col items-center gap-2 text-center">
                  <img
                    src={DAYAH_ASSETS.logoYayasan}
                    alt="Lambang resmi Yayasan Darul Falah Al-Aziziyah"
                    className="w-20 h-20 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[11px] font-semibold text-[#2B523E] leading-tight">
                    Yayasan Darul Falah Al Aziziyah
                  </span>
                </div>
                <div className="w-px h-20 bg-[#B5D9C2] shrink-0" aria-hidden="true" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <img
                    src="/assets/aistudio/Logo_Dayah_Fix_fb9a5367.png"
                    alt="Lambang resmi Dayah Darul Falah"
                    className="w-20 h-20 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[11px] font-semibold text-[#0B6637]">
                    Dayah Darul Falah
                  </span>
                </div>
              </div>
              <div className="pt-4 border-t border-[#D6EADF] text-center">
                <p className="text-xs font-bold text-[#0B6637]">
                  Identitas Resmi Dayah &amp; Yayasan
                </p>
                <p className="text-xs text-[#2B523E] mt-1">
                  Darul Falah Al-Aziziyyah · Aceh Tamiang
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
