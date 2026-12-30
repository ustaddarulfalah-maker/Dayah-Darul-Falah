import { AnimatePresence, motion } from 'framer-motion';
import { Image as ImageIcon, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { GalleryCategory, GalleryItem } from '../types/pesantren';

interface GallerySectionProps {
  items: GalleryItem[];
}

const CATEGORIES: Array<'Semua' | GalleryCategory> = [
  'Semua',
  'Fasilitas',
  'Kegiatan',
  'Kebersamaan',
];

function ResilientPhoto({
  src,
  alt,
  title,
  className = '',
}: {
  src: string;
  alt: string;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#C8E8D3] to-[#9ED1B0] flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <ImageIcon className="w-8 h-8 text-[#0B6637]/60 mb-2" />
        <p className="text-xs font-medium text-[#0A3C22] line-clamp-2">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function GallerySection({ items }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<'Semua' | GalleryCategory>('Semua');
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'Semua') return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    if (selected) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [selected]);

  return (
    <section id="galeri" className="w-full py-20 sm:py-24 bg-[#EDF8F1] border-b border-[#B5D9C2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-sm font-bold text-[#0E7A42] mb-2">Galeri Kegiatan</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A3C22] tracking-tight leading-tight [text-wrap:balance]">
              Dokumentasi Lingkungan dan Kehidupan Santri
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori galeri"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#CBE8D5] rounded-lg w-fit"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B6637] text-white shadow-sm'
                      : 'text-[#0D3B23] hover:bg-white/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#B5D9C2] rounded-xl py-16 text-center text-sm text-[#426B55]">
            Belum ada foto pada kategori {activeCategory}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => (
              <motion.figure
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.05, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group bg-white border border-[#A5CFAF] rounded-xl overflow-hidden shadow-sm hover:border-[#0B6637] hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B6637]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#D5EDE0]">
                    <ResilientPhoto
                      src={item.imageUrl}
                      alt={item.title}
                      title={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  </div>
                  <figcaption className="p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#0E7A42] mb-1.5">
                      <span>{item.category}</span>
                      <span aria-hidden="true" className="text-[#8BC29E]">·</span>
                      <span className="text-[#426B55]">{item.dateLabel}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#0A3C22] group-hover:text-[#0B6637] transition-colors mb-1.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#2B523E] leading-relaxed line-clamp-2">
                      {item.caption}
                    </p>
                  </figcaption>
                </button>
              </motion.figure>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-[#052917]/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl border border-[#8BC29E]"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup tampilan foto"
                className="absolute top-3 right-3 z-20 p-2 bg-[#06351E]/80 hover:bg-[#0B6637] text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="bg-[#06351E] max-h-[65vh] flex items-center justify-center overflow-hidden">
                <ResilientPhoto
                  src={selected.imageUrl}
                  alt={selected.title}
                  title={selected.title}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0E7A42] mb-1.5">
                  <span>{selected.category}</span>
                  <span aria-hidden="true" className="text-[#8BC29E]">·</span>
                  <span className="text-[#426B55]">{selected.dateLabel}</span>
                </div>
                <h3
                  id="lightbox-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#0A3C22] mb-2"
                >
                  {selected.title}
                </h3>
                <p className="text-sm text-[#2B523E] leading-relaxed">{selected.caption}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
