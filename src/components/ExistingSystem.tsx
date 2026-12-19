import React from 'react';
import { motion } from 'framer-motion';
import { History, XCircle, AlertTriangle, SunMedium, Camera, Image, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { EXISTING_SYSTEM_DATA, LIMITATIONS_DATA } from '../data/projectData';

export const ExistingSystem: React.FC = () => {
  const limitationIcons: Record<string, React.ElementType> = {
    SunMedium,
    Camera,
    Image,
    ShieldAlert,
  };

  return (
    <section id="existing" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>Legacy vs. Technical Boundary</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Existing System & System Limitations
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            A critical examination of traditional manual methods alongside documented operational constraints.
          </p>
        </div>

        {/* Existing Traditional System Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 glass-card p-6 sm:p-8 rounded-2xl border border-amber-500/20 bg-slate-900/40"
          >
            <div className="flex items-center gap-3 mb-6 pb-3 border-b border-slate-800">
              <div className="p-2.5 rounded-xl bg-amber-950/50 text-amber-400 border border-amber-500/30">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Traditional Attendance Mechanisms</h3>
                <p className="text-xs text-slate-400">Current manual practices in conventional colleges</p>
              </div>
            </div>

            <div className="space-y-4">
              {EXISTING_SYSTEM_DATA.methods.map((method) => (
                <div key={method.title} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div className="font-semibold text-sm text-slate-200 mb-1">{method.title}</div>
                  <div className="text-xs text-slate-400 leading-relaxed">{method.desc}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Legacy Drawbacks List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-5 glass-card p-6 sm:p-8 rounded-2xl border border-red-500/20 bg-gradient-to-b from-red-950/20 to-slate-950/60"
          >
            <div className="flex items-center gap-3 mb-6 pb-3 border-b border-slate-800">
              <div className="p-2.5 rounded-xl bg-red-950/50 text-red-400 border border-red-500/30">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Major Drawbacks</h3>
                <p className="text-xs text-slate-400">Bottlenecks identified in report</p>
              </div>
            </div>

            <div className="space-y-3">
              {EXISTING_SYSTEM_DATA.drawbacks.map((drawback, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                  <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span>{drawback}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* System Limitations (Extracted verbatim from Section 9.0 of report) */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <div className="p-1.5 rounded-lg bg-amber-950/60 text-amber-400 border border-amber-500/30">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Reported System Limitations & Mitigations</h3>
              <p className="text-xs text-slate-400">Documented in Section 9.0 (Page 20) with applied engineering mitigations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {LIMITATIONS_DATA.map((lim, idx) => {
              const Icon = limitationIcons[lim.icon] || AlertTriangle;
              return (
                <motion.div
                  key={lim.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="glass-card p-5 rounded-2xl border border-amber-500/20 bg-slate-900/50 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="p-2.5 w-fit rounded-xl bg-amber-950/40 text-amber-400 border border-amber-500/30">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-sm text-white">{lim.title}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lim.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-emerald-400 flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span><strong>Mitigation:</strong> {lim.mitigation}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
