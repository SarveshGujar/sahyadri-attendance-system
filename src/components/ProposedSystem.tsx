import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Cpu, Database, Mail, BarChart3, ArrowRight, ShieldCheck, Check } from 'lucide-react';

export const ProposedSystem: React.FC = () => {
  const proposedPillars = [
    {
      title: "Contactless AI Biometrics",
      description: "Automated student detection and recognition in live video streams via OpenCV, Haar Cascade, and SVM/LBPH classifiers.",
      icon: Cpu,
      color: "text-cyan-400",
      bg: "bg-cyan-950/30",
      border: "border-cyan-500/30"
    },
    {
      title: "Real-Time MySQL Relational Core",
      description: "Direct transactional synchronization with `student_db`, eliminating paper registers and manual spreadsheet clerical work.",
      icon: Database,
      color: "text-blue-400",
      bg: "bg-blue-950/30",
      border: "border-blue-500/30"
    },
    {
      title: "Automated < 75% Email Alerts",
      description: "Intelligent background daemon that dispatches examination ineligibility warnings to students and parents proactively.",
      icon: Mail,
      color: "text-amber-400",
      bg: "bg-amber-950/30",
      border: "border-amber-500/30"
    },
    {
      title: "Interactive Visualization & BI",
      description: "Centralized graphical interface and Power BI visual dashboards providing actionable insights into attendance patterns.",
      icon: BarChart3,
      color: "text-emerald-400",
      bg: "bg-emerald-950/30",
      border: "border-emerald-500/30"
    }
  ];

  return (
    <section id="proposed" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Engineered Solution</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Proposed Smart Attendance System
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            A comprehensive, data-driven automation architecture unifying biometric computer vision, relational data integrity, and proactive alert delivery.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {proposedPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`glass-card glass-card-hover p-6 rounded-2xl border ${pillar.border} ${pillar.bg} flex flex-col justify-between`}
              >
                <div>
                  <div className={`p-3 w-fit rounded-xl bg-slate-900/90 border border-slate-700/60 ${pillar.color} mb-4 shadow-inner`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{pillar.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{pillar.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Process Flow Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card p-6 sm:p-8 rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-slate-900/70 to-indigo-950/40"
        >
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-6 h-6 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">How the Proposed Solution Resolves Legacy Deficiencies</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <div className="font-bold text-cyan-400">1. Instant Recognition</div>
              <p>Webcam captures live faces in milliseconds, eliminating manual roll call delays completely.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <div className="font-bold text-blue-400">2. Real-Time Logging</div>
              <p>MySQL automatically verifies PRN and records timestamped attendance with zero manual intervention.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <div className="font-bold text-amber-400">3. Proactive Auto-Mail</div>
              <p>Continuous threshold evaluation triggers automated emails to students & guardians if attendance falls below 75%.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
