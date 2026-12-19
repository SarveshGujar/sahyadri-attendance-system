import React from 'react';
import { motion } from 'framer-motion';
import { FolderGit2, Monitor, Database, Camera, LayoutGrid, Cpu, Mail, CheckCircle2 } from 'lucide-react';
import { MODULES_DATA } from '../data/projectData';

export const Modules: React.FC = () => {
  const moduleIcons: Record<number, React.ElementType> = {
    1: Monitor,
    2: Database,
    3: Camera,
    4: LayoutGrid,
    5: Cpu,
    6: Mail,
  };

  return (
    <section id="modules" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Core System Functional Units</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Project Modules
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Six interconnected modules documented in Section 3.0 (Pages 11–12) and Section 4.0 of the official report.
          </p>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {MODULES_DATA.map((mod, idx) => {
            const Icon = moduleIcons[mod.moduleNumber] || Cpu;

            return (
              <motion.div
                key={mod.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-card p-6 sm:p-7 rounded-3xl border border-blue-500/25 bg-gradient-to-br from-[#09152b]/95 via-[#0a1426]/90 to-[#070e1c]/95 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-400/50 transition-all duration-300"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-blue-950 border border-blue-500/30 text-cyan-400 group-hover:bg-cyan-500/20 group-hover:border-cyan-400/40 transition-colors shadow-inner">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                          Module 0{mod.moduleNumber}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-white leading-tight">
                          {mod.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-blue-300/90 mb-2.5">
                    {mod.tagline}
                  </p>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                    {mod.description}
                  </p>

                  {/* Key Components */}
                  <div className="space-y-2 mb-5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Module Components:
                    </div>
                    {mod.keyComponents.map((comp, cIdx) => (
                      <div key={cIdx} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                        <span>{comp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Chips */}
                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                  {mod.techDetails.map((tech, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-900 text-slate-300 border border-slate-800"
                    >
                      {tech}
                    </span>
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
