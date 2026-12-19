import React from 'react';
import { motion } from 'framer-motion';
import { HardDrive, Monitor, CheckCircle2, Cpu, Laptop } from 'lucide-react';
import { REQUIREMENTS_DATA } from '../data/projectData';

export const Requirements: React.FC = () => {
  return (
    <section id="requirements" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Laptop className="w-3.5 h-3.5" />
            <span>Specifications</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            System Requirements
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Hardware configurations and software dependencies required for training, real-time recognition, and database operations.
          </p>
        </div>

        {/* Requirements Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Software Requirements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="glass-card p-6 sm:p-8 rounded-3xl border border-blue-500/30 bg-slate-900/40"
          >
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
              <div className="p-2.5 rounded-xl bg-blue-950 text-cyan-400 border border-blue-500/30">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Software Environment</h3>
                <p className="text-xs text-slate-400">Operating system and runtime libraries</p>
              </div>
            </div>

            <div className="space-y-3">
              {REQUIREMENTS_DATA.software.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs"
                >
                  <span className="font-semibold text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                    {item.name}
                  </span>
                  <span className="font-mono text-cyan-300 text-right">{item.spec}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hardware Requirements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="glass-card p-6 sm:p-8 rounded-3xl border border-indigo-500/30 bg-slate-900/40"
          >
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
              <div className="p-2.5 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-500/30">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Hardware Specifications</h3>
                <p className="text-xs text-slate-400">Minimum computational and camera benchmarks</p>
              </div>
            </div>

            <div className="space-y-3">
              {REQUIREMENTS_DATA.hardware.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs"
                >
                  <span className="font-semibold text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                    {item.name}
                  </span>
                  <span className="font-mono text-indigo-300 text-right">{item.spec}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
