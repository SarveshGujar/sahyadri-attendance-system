import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Sparkles, Quote } from 'lucide-react';
import { CONCLUSION_DATA, PROJECT_INFO } from '../data/projectData';
import logoImg from '../assets/college-logo.png';

export const Conclusion: React.FC = () => {
  return (
    <section id="conclusion" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Academic Synthesis</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Conclusion & Final Remarks
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Final synthesis extracted from Section 8.0 (Page 19) of the project report.
          </p>
        </div>

        {/* Conclusion Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card p-6 sm:p-10 rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#09152b]/95 via-[#0a1426]/90 to-[#070e1c]/95 max-w-4xl mx-auto shadow-2xl relative overflow-hidden"
        >
          <Quote className="w-12 h-12 text-blue-500/20 absolute top-6 right-6 pointer-events-none" />

          <div className="flex items-center gap-4 mb-6 pb-4 border-b border-blue-900/40">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Project Conclusion & Institutional Impact
              </h3>
              <p className="text-xs text-slate-400">
                {PROJECT_INFO.college} • Department of Data Science / Computer Engineering
              </p>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed text-justify">
            {CONCLUSION_DATA.text}
          </p>

          <div className="mt-8 pt-6 border-t border-blue-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 p-1 flex items-center justify-center">
                <img src={logoImg} alt="College Logo" className="w-full h-full object-contain" />
              </div>
              <div className="text-xs text-slate-400">
                Official Presentation for <strong className="text-white">{PROJECT_INFO.college}</strong>
              </div>
            </div>

            <div className="px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-blue-500/30 text-cyan-300 text-xs font-semibold">
              Academic Year {PROJECT_INFO.academicYear}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
