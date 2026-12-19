import React from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, ShieldCheck, Clock, MailCheck, Database, TrendingUp, ScanFace } from 'lucide-react';
import { ADVANTAGES_DATA } from '../data/projectData';

export const Advantages: React.FC = () => {
  const iconMap: Record<string, React.ElementType> = {
    ShieldCheck,
    Clock,
    MailCheck,
    Database,
    TrendingUp,
    ScanFace,
  };

  return (
    <section id="advantages" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Institutional Benefits</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Key Advantages
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Tangible operational improvements delivered to students, educators, and academic administration.
          </p>
        </div>

        {/* Advantages 6-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ADVANTAGES_DATA.map((adv, idx) => {
            const Icon = iconMap[adv.icon] || ShieldCheck;
            return (
              <motion.div
                key={adv.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="glass-card glass-card-hover p-6 rounded-2xl border border-emerald-500/20 bg-slate-900/40 flex flex-col justify-between"
              >
                <div>
                  <div className="p-3 w-fit rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 mb-4 shadow-inner">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">
                    {adv.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {adv.description}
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
