import React from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, UserX, Clock, FileWarning, BellOff, ArrowUpRight } from 'lucide-react';
import { PROBLEM_STATEMENTS } from '../data/projectData';

export const ProblemStatement: React.FC = () => {
  const iconMap: Record<string, React.ElementType> = {
    UserX,
    Clock,
    FileWarning,
    BellOff,
  };

  return (
    <section id="problems" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/40 border border-red-500/30 text-red-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>Academic Challenges</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Problem Statement
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Critical vulnerabilities and systemic bottlenecks inherent in conventional classroom attendance workflows.
          </p>
        </div>

        {/* Problem Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROBLEM_STATEMENTS.map((prob, idx) => {
            const Icon = iconMap[prob.icon] || AlertOctagon;
            return (
              <motion.div
                key={prob.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-card glass-card-hover p-6 sm:p-7 rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-950/15 via-slate-900/60 to-slate-950/60 relative overflow-hidden"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-red-950/50 text-red-400 border border-red-500/30 shadow-inner">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-mono font-bold text-red-400/80 px-2.5 py-1 rounded-full bg-red-950/40 border border-red-900/50">
                    Challenge 0{idx + 1}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2">
                  {prob.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  {prob.description}
                </p>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Institutional Impact:</span>
                  <span className="font-semibold text-red-300 flex items-center gap-1">
                    {prob.impact}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
