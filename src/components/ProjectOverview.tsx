import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Building, Layers, Sparkles, Calendar, Award, CheckCircle } from 'lucide-react';
import { PROJECT_INFO } from '../data/projectData';

export const ProjectOverview: React.FC = () => {
  const overviewCards = [
    {
      label: "Project Title",
      value: PROJECT_INFO.title,
      icon: Award,
      color: "text-cyan-400",
      border: "border-cyan-500/30",
      bg: "bg-cyan-950/20"
    },
    {
      label: "Academic Institution",
      value: `${PROJECT_INFO.college}, ${PROJECT_INFO.collegeLocation}`,
      icon: Building,
      color: "text-blue-400",
      border: "border-blue-500/30",
      bg: "bg-blue-950/20"
    },
    {
      label: "Domain & Core Specialization",
      value: `${PROJECT_INFO.domain} • ${PROJECT_INFO.subdomain}`,
      icon: Layers,
      color: "text-indigo-400",
      border: "border-indigo-500/30",
      bg: "bg-indigo-950/20"
    },
    {
      label: "Project Type & Scope",
      value: PROJECT_INFO.projectType,
      icon: GraduationCap,
      color: "text-emerald-400",
      border: "border-emerald-500/30",
      bg: "bg-emerald-950/20"
    },
  ];

  return (
    <section id="overview" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Metadata & Scope</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Project Overview
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Official project parameters, institutional alignment, and foundational framework.
          </p>
        </div>

        {/* Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          {overviewCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`glass-card glass-card-hover p-6 rounded-2xl border ${card.border} ${card.bg} relative overflow-hidden`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 ${card.color} shadow-inner`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {card.label}
                    </div>
                    <div className="text-base sm:text-lg font-bold text-white leading-snug">
                      {card.value}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Highlight Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="glass-card p-6 sm:p-8 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-indigo-950/40"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                <Calendar className="w-4 h-4" />
                <span>Academic Project Horizon: {PROJECT_INFO.academicYear}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Transforming Classroom Accountability at Sahyadri Polytechnic
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Engineered to replace slow, vulnerable manual registers with high-precision computer vision algorithms, real-time MySQL transactional logs, and proactive notification engines for academic compliance.
              </p>
            </div>

            <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Zero manual register dependencies</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Enforces {PROJECT_INFO.thresholdPercent} mandatory exam attendance</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Instant parent/guardian awareness</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
