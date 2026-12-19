import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Cloud, Smartphone, LineChart, Activity, ChevronRight } from 'lucide-react';
import { FUTURE_SCOPE_DATA } from '../data/projectData';

export const FutureScope: React.FC = () => {
  const iconMap: Record<string, React.ElementType> = {
    Cloud,
    Smartphone,
    LineChart,
    Activity,
  };

  return (
    <section id="future" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>Technological Horizon</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Future Scope & Scalability
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Roadmap for cloud synchronization, cross-platform mobile apps, and predictive machine learning analytics.
          </p>
        </div>

        {/* Future Scope Timeline / Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {FUTURE_SCOPE_DATA.map((item, idx) => {
            const Icon = iconMap[item.icon] || Compass;
            return (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-card glass-card-hover p-6 sm:p-7 rounded-3xl border border-blue-500/20 bg-slate-900/40 relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-blue-950 text-cyan-400 border border-blue-500/30 shadow-inner">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-blue-950/80 text-cyan-400 border border-blue-500/30">
                      Phase {item.number}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
