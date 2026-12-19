import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ScanFace, Database, Mail, BarChart3, Search, ShieldCheck } from 'lucide-react';

export const Features: React.FC = () => {
  const featuresList = [
    {
      title: "Contactless Facial Verification",
      description: "Fast, hygienic, and automated face detection using OpenCV and Haar Cascade algorithms, eliminating physical touchpoints.",
      icon: ScanFace,
      color: "text-cyan-400",
      border: "border-cyan-500/30"
    },
    {
      title: "Real-Time MySQL Synchronization",
      description: "Direct database write operations via MySQL Connector ensure instantaneous attendance timestamping and record persistence.",
      icon: Database,
      color: "text-blue-400",
      border: "border-blue-500/30"
    },
    {
      title: "Automated < 75% Attendance Ineligibility Alerts",
      description: "Built-in SMTP engine proactively dispatches exam ineligibility warning notices to students and guardians when attendance drops.",
      icon: Mail,
      color: "text-amber-400",
      border: "border-amber-500/30"
    },
    {
      title: "Interactive Power BI Visual Dashboard",
      description: "Comprehensive attendance visualization with charts and trend summaries, enabling educators to spot irregular patterns early.",
      icon: BarChart3,
      color: "text-indigo-400",
      border: "border-indigo-500/30"
    },
    {
      title: "Tabular Treeview Search & Filtering",
      description: "Search and filter registered student records by PRN, Roll Number, Course, and Department in real time within the desktop GUI.",
      icon: Search,
      color: "text-emerald-400",
      border: "border-emerald-500/30"
    },
    {
      title: "Zero Proxy Risk & Tamper Resistance",
      description: "Strict biometric identification prevents buddy punching, unauthorized student substitutions, and physical register tampering.",
      icon: ShieldCheck,
      color: "text-purple-400",
      border: "border-purple-500/30"
    }
  ];

  return (
    <section id="features" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Key Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Key System Features
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Core functional highlights and innovations engineered into the Smart Attendance System.
          </p>
        </div>

        {/* Features 6-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuresList.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`glass-card glass-card-hover p-6 sm:p-7 rounded-2xl border ${feat.border} bg-slate-900/40 flex flex-col justify-between`}
              >
                <div>
                  <div className={`p-3 w-fit rounded-xl bg-slate-900 border border-slate-700/80 ${feat.color} mb-4 shadow-inner`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
