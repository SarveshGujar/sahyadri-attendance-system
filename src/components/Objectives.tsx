import React from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, ChevronRight, LayoutDashboard, Database, Camera, Monitor } from 'lucide-react';
import { OBJECTIVES_DATA } from '../data/projectData';

export const Objectives: React.FC = () => {
  const objectiveIcons = [LayoutDashboard, Database, Camera, Monitor];

  return (
    <section id="objectives" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Target className="w-3.5 h-3.5" />
            <span>Academic Milestones</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Project Objectives
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Four primary engineering and research benchmarks defined in Section 3.0 of the official report.
          </p>
        </div>

        {/* Objectives 4-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {OBJECTIVES_DATA.map((obj, idx) => {
            const Icon = objectiveIcons[idx] || Target;
            return (
              <motion.div
                key={obj.number}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-card glass-card-hover p-6 sm:p-8 rounded-3xl border border-blue-500/25 bg-gradient-to-br from-[#09152b]/90 via-[#0a1426]/90 to-[#070e1c]/90 relative overflow-hidden flex flex-col justify-between"
              >
                {/* Background Number Accent */}
                <div className="absolute top-4 right-6 text-6xl sm:text-7xl font-black text-blue-500/5 font-mono pointer-events-none select-none">
                  {obj.number}
                </div>

                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-600/30 to-cyan-500/20 border border-blue-400/30 text-cyan-300 shadow-md">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-blue-950/80 border border-blue-500/30 text-cyan-400">
                        Objective {obj.number}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2 leading-snug">
                    {obj.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                    {obj.description}
                  </p>
                </div>

                {/* Sub-aspects / Specifications */}
                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Implementation Deliverables:
                  </div>
                  {obj.keyAspects.map((aspect, aIdx) => (
                    <div key={aIdx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{aspect}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
