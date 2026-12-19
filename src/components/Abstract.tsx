import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Camera, Mail, Database, BarChart3, KeyRound, ShieldAlert } from 'lucide-react';
import { ABSTRACT_DATA } from '../data/projectData';

export const Abstract: React.FC = () => {
  return (
    <section id="abstract" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <FileText className="w-3.5 h-3.5" />
            <span>Academic Source of Truth</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Project Abstract
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Official summary directly from the project report, detailing the hybrid AI methodology and automated intervention workflow.
          </p>
        </div>

        {/* Abstract Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card p-6 sm:p-10 rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#09152b]/90 via-[#0a1426]/90 to-[#070e1c]/90 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle Ambient Decorative Glows */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Heading with academic quote styling */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-blue-900/40">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">Executive Abstract</h3>
              <p className="text-xs text-slate-400">Documented in Section 1.0 (Page 7) of the Official Report</p>
            </div>
          </div>

          {/* Abstract Text with styled highlights */}
          <div className="text-base sm:text-lg text-slate-200 leading-relaxed space-y-4 font-normal text-justify">
            <p>
              This project introduces a robust <strong className="text-white font-semibold">Smart Attendance System</strong> that revolutionizes traditional attendance management using advanced <strong className="text-cyan-300 font-semibold">face recognition technology</strong>. Employing a hybrid Machine Learning approach by <strong className="text-blue-300 font-semibold">Artificial Intelligence (AI)</strong>, it utilizes <strong className="text-cyan-300 font-semibold">OpenCV with an SVM classifier</strong> for accurate student identification and real-time attendance logging.
            </p>
            <p>
              The system provides a <strong className="text-indigo-300 font-semibold">dynamic dashboard</strong> for real-time insights into attendance patterns. A key <strong className="text-amber-300 font-semibold">auto-mail alert feature</strong> proactively notifies students and guardians when predefined attendance thresholds are not met.
            </p>
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/25 border border-amber-500/40 text-amber-200 text-sm sm:text-base my-4 flex items-start gap-3.5 shadow-lg">
              <ShieldAlert className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-300 font-bold block mb-1">Critical Examination Eligibility Rule:</strong>
                "Critically, if a student falls below <strong className="text-white font-bold underline decoration-amber-400">75% attendance</strong>, the system automatically emails them, stating their ineligibility for the final examination and the need to improve attendance."
              </div>
            </div>
            <p>
              This innovative system significantly <strong className="text-emerald-300 font-semibold">reduces proxy attendance</strong>, saves teacher time, fosters student accountability, and enhances institutional efficiency through timely intervention and improved academic engagement, offering a comprehensive, data-driven solution.
            </p>
          </div>

          {/* Keywords Section */}
          <div className="mt-8 pt-6 border-t border-blue-900/40">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
              <span>Report Keywords & Index Terms</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ABSTRACT_DATA.keywords.map((kw) => (
                <span
                  key={kw}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-blue-950/80 border border-blue-500/30 text-cyan-300 shadow-sm"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Abstract Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <div className="glass-card p-5 rounded-2xl border border-cyan-500/30 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-cyan-950/50 text-cyan-400 border border-cyan-500/30">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Vision & AI</div>
              <div className="text-sm font-bold text-white">OpenCV + SVM / LBPH</div>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-amber-500/30 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-950/50 text-amber-400 border border-amber-500/30">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Auto-Alert Engine</div>
              <div className="text-sm font-bold text-white">&lt; 75% Auto-Mail Trigger</div>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-blue-500/30 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-blue-950/50 text-blue-400 border border-blue-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Storage Engine</div>
              <div className="text-sm font-bold text-white">MySQL Real-Time Logs</div>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-indigo-500/30 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-indigo-950/50 text-indigo-400 border border-indigo-500/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Visual Insights</div>
              <div className="text-sm font-bold text-white">Power BI Analytics</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
