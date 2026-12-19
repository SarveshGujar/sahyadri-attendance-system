import React from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { RESULTS_DATA } from '../data/projectData';

export const Results: React.FC = () => {
  return (
    <section id="results" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>Academic Verification</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Results & Project Outcomes
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Documented achievements and functional verifications recorded in Section 7.0 (Page 18) of the official report.
          </p>
        </div>

        {/* Results 4-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {RESULTS_DATA.map((res, idx) => (
            <motion.div
              key={res.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="glass-card p-6 sm:p-7 rounded-2xl border border-emerald-500/25 bg-slate-900/40 relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified Outcome 0{idx + 1}</span>
                </span>
                <span className="text-[11px] font-mono text-slate-500">Report Sec 7.0</span>
              </div>

              <h3 className="text-base font-bold text-white mb-2">
                {res.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {res.outcome}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
