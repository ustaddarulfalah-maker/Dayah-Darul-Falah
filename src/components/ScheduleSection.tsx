import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import type { ScheduleItem, SchedulePeriod } from '../types/pesantren';

interface ScheduleSectionProps {
  schedules: ScheduleItem[];
}

const PERIOD_FILTERS: Array<'Semua' | SchedulePeriod> = [
  'Semua',
  'Subuh & Pagi',
  'Siang',
  'Sore',
  'Malam',
];

export function ScheduleSection({ schedules }: ScheduleSectionProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'Semua' | SchedulePeriod>('Semua');

  const filtered = useMemo(() => {
    if (selectedPeriod === 'Semua') return schedules;
    return schedules.filter((item) => item.period === selectedPeriod);
  }, [schedules, selectedPeriod]);

  return (
    <section id="jadwal" className="w-full py-20 sm:py-24 bg-[#DAF0E1] border-b border-[#AED6BC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-sm font-bold text-[#0E7A42] mb-2">Jadwal Kegiatan Harian</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A3C22] tracking-tight leading-tight [text-wrap:balance]">
              Ritme Ibadah dan Belajar Sepanjang Hari
            </h2>
          </div>

          {/* Interactive segmented filter tabs */}
          <div
            role="tablist"
            aria-label="Filter waktu jadwal harian"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#BFE3CB] rounded-lg w-fit"
          >
            {PERIOD_FILTERS.map((period) => {
              const active = selectedPeriod === period;
              return (
                <button
                  key={period}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B6637] text-white shadow-sm'
                      : 'text-[#0D3B23] hover:bg-white/60'
                  }`}
                >
                  {period}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crisp white schedule sheet on lush mint-green background */}
        <div className="bg-white border border-[#A4D3B5] rounded-xl overflow-hidden shadow-sm">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#426B55]">
              Belum ada jadwal pada waktu {selectedPeriod}.
            </div>
          ) : (
            <div className="divide-y divide-[#DDF0E3]">
              {filtered.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(idx * 0.025, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-4 px-5 sm:px-6 hover:bg-[#EFF9F2] transition-colors items-baseline"
                >
                  <div className="md:col-span-3 flex items-center justify-between md:justify-start gap-4">
                    <span className="font-mono-tabular text-sm font-semibold text-[#0B6637] whitespace-nowrap">
                      {item.time}
                    </span>
                    <span className="text-xs font-medium text-[#2B523E] md:hidden">{item.period}</span>
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="text-base font-semibold text-[#0A3C22]">{item.activity}</h3>
                    <p className="text-xs font-medium text-[#426B55] mt-0.5 hidden md:block">
                      {item.period}
                    </p>
                  </div>
                  <p className="md:col-span-5 text-sm text-[#234734] leading-relaxed">
                    {item.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
