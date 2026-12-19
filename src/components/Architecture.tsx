import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Monitor, Cpu, Database, BarChart3, Mail, ArrowDown, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const Architecture: React.FC = () => {
  const [activeTier, setActiveTier] = useState<number | null>(null);

  const tiers = [
    {
      id: 1,
      title: "Tier 1: Presentation & GUI Layer",
      subtitle: "Tkinter Desktop Interface & Video Capture",
      icon: Monitor,
      color: "text-cyan-400",
      border: "border-cyan-500/40",
      bg: "bg-cyan-950/20",
      components: [
        "Student Data Entry Form (Tkinter Frames)",
        "Live Webcam Video Feed (OpenCV Stream)",
        "Student Records Treeview Table (Search / Filter)",
        "Centralized Modular Dashboard Navigation"
      ],
      description: "Provides faculty and administrators with an intuitive desktop environment for student record CRUD operations, webcam photo sample capturing, and real-time operational controls."
    },
    {
      id: 2,
      title: "Tier 2: Computer Vision & AI Logic Layer",
      subtitle: "OpenCV, Haar Cascade, LBPH / SVM Classifier",
      icon: Cpu,
      color: "text-blue-400",
      border: "border-blue-500/40",
      bg: "bg-blue-950/20",
      components: [
        "Haar Cascade Face Detection Pipeline",
        "Grayscale Normalization & Noise Reduction",
        "LBPH / SVM Facial Feature Matching",
        "Confidence Score Verification & PRN Mapping",
        "Auto-Mail Threshold Evaluator Daemon"
      ],
      description: "Processes live frames from the camera, isolates facial regions, computes facial embeddings, matches them against the trained dataset, and marks verified attendance."
    },
    {
      id: 3,
      title: "Tier 3: MySQL Relational Database Layer",
      subtitle: "MySQL Server + Python MySQL Connector",
      icon: Database,
      color: "text-indigo-400",
      border: "border-indigo-500/40",
      bg: "bg-indigo-950/20",
      components: [
        "Database: `student_db`",
        "Master Table: `student` (PRN, Name, Roll No, Dept, Email)",
        "Transactional Table: `attendance` (Timestamp, Status)",
        "Cursor Objects & Parameterized SQL Queries"
      ],
      description: "Safely persists all student demographics, biometric sample mappings, and daily timestamped attendance logs with full ACID transactional integrity and fast indexing."
    },
    {
      id: 4,
      title: "Tier 4: Analytics, Reporting & Alert Layer",
      subtitle: "Power BI Visualizations & SMTP Ineligibility Alerts",
      icon: BarChart3,
      color: "text-amber-400",
      border: "border-amber-500/40",
      bg: "bg-amber-950/20",
      components: [
        "Power BI / Real-Time Attendance Graphs",
        "Defaulter Trend Analysis & Punctuality Insights",
        "Auto-Mail Dispatcher for < 75% Attendance",
        "Automated Examination Ineligibility Warnings"
      ],
      description: "Aggregates real-time attendance statistics, renders visual trend charts for departmental leaders, and triggers automated email warnings to students and parents."
    }
  ];

  return (
    <section id="architecture" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Layers className="w-3.5 h-3.5" />
            <span>System Design & Data Flow</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            System Architecture
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            A modular 4-tier architectural blueprint integrating client GUI, computer vision models, MySQL transactional storage, and automated notification pipelines.
          </p>
        </div>

        {/* Architecture Diagram Interactive Tiers */}
        <div className="space-y-4 max-w-5xl mx-auto">
          {tiers.map((tier, idx) => {
            const Icon = tier.icon;
            const isSelected = activeTier === tier.id;

            return (
              <React.Fragment key={tier.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  onClick={() => setActiveTier(isSelected ? null : tier.id)}
                  className={`glass-card p-5 sm:p-6 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? `${tier.border} ${tier.bg} ring-2 ring-blue-500/40 shadow-xl`
                      : 'border-slate-800 hover:border-blue-500/30 bg-slate-900/40'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Tier Header */}
                    <div className="flex items-start sm:items-center gap-4">
                      <div className={`p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 ${tier.color} shadow-inner flex-shrink-0`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-bold text-white">
                            {tier.title}
                          </h3>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            Layer 0{tier.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{tier.subtitle}</p>
                      </div>
                    </div>

                    {/* Component Chips */}
                    <div className="flex flex-wrap gap-1.5 md:max-w-md">
                      {tier.components.slice(0, 2).map((comp, cIdx) => (
                        <span
                          key={cIdx}
                          className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"
                        >
                          {comp}
                        </span>
                      ))}
                      {tier.components.length > 2 && (
                        <span className="px-2 py-1 rounded-md text-[11px] font-medium bg-blue-950/60 text-cyan-400 border border-blue-800/50">
                          +{tier.components.length - 2} more components
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Expanded Details when Clicked */}
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                      className="mt-5 pt-4 border-t border-slate-800 text-xs sm:text-sm text-slate-300 space-y-3"
                    >
                      <p className="leading-relaxed">{tier.description}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                        {tier.components.map((comp, cIdx) => (
                          <div key={cIdx} className="flex items-center gap-2 text-xs text-slate-200">
                            <CheckCircle2 className={`w-3.5 h-3.5 ${tier.color} flex-shrink-0`} />
                            <span>{comp}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </motion.div>

                {/* Connector Arrow between Tiers */}
                {idx < tiers.length - 1 && (
                  <div className="flex justify-center my-1">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/40 border border-blue-900/50 text-[11px] text-cyan-400 font-mono">
                      <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                      <span>Synchronous Data & Control Pipeline</span>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Interaction Hint */}
        <div className="mt-8 text-center text-xs text-slate-500">
          💡 Click any architectural tier to inspect granular component specifications and data pipelines.
        </div>
      </div>
    </section>
  );
};
