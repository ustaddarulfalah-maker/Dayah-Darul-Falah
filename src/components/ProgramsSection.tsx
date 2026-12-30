import { motion } from 'framer-motion';
import type { ProgramItem } from '../types/pesantren';

interface ProgramsSectionProps {
  programs: ProgramItem[];
}

export function ProgramsSection({ programs }: ProgramsSectionProps) {
  return (
    <section
      id="program"
      className="w-full py-20 sm:py-24 bg-gradient-to-br from-[#0B6637] to-[#074425] text-white border-b border-[#06351E]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-bold text-[#F3D27A] mb-2">Program Pendidikan</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight [text-wrap:balance] mb-4">
            Kurikulum Terpadu Al-Qur’an dan Kitab Kuning
          </h2>
          <p className="text-base text-[#DCF1E3] leading-relaxed">
            Setiap santri mengikuti jenjang pembelajaran yang terukur sesuai kemampuan bacaan, usia,
            serta kesiapan mengikuti kelas mukim maupun non-mukim.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {programs.map((prog, index) => (
            <motion.article
              key={prog.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: Math.min(index * 0.06, 0.24),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="bg-white text-[#0D2B1B] border border-[#9ED1B0] rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-lg shadow-[#052D18]/25 hover:-translate-y-0.5 transition-transform duration-200"
            >
              <div>
                <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#D6EADF]">
                  <span className="font-mono-tabular text-xs font-semibold text-[#B58A1E]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#2B523E]">
                    <span>{prog.level}</span>
                    <span aria-hidden="true" className="text-[#8BC29E]">·</span>
                    <span>{prog.duration}</span>
                  </div>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0A5C32] mb-3 leading-snug">
                  {prog.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#234734] leading-relaxed mb-6">
                  {prog.description}
                </p>
              </div>
              <div className="pt-4 border-t border-[#D6EADF]">
                <p className="text-xs font-semibold text-[#0E7A42] mb-1">Materi Utama</p>
                <p className="text-sm font-medium text-[#0D2B1B]">{prog.focus}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
