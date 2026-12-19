import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Cpu, Sparkles, Database, ShieldCheck, CheckCircle2, ChevronRight, Play, UserPlus } from 'lucide-react';
import logoImg from '../assets/college-logo.png';
import { PROJECT_INFO } from '../data/projectData';

export const Hero: React.FC = () => {
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="relative min-h-[85vh] flex items-center justify-center pt-24 pb-12 overflow-hidden">
      {/* Background Decorative Grid and Glows */}
      <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none animate-glow" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-20 left-10 w-[350px] h-[350px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
        {/* College & Department Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-blue-950/70 border border-blue-500/30 text-blue-200 text-xs sm:text-sm font-semibold mb-6 backdrop-blur-md shadow-lg shadow-blue-950/50"
        >
          <div className="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 bg-white/10 p-0.5">
            <img src={logoImg} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-cyan-400 font-bold tracking-wider uppercase">
            {PROJECT_INFO.college}
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline text-slate-300 font-normal">
            FACE RECOGNITION ATTENDANCE SYSTEM
          </span>
        </motion.div>

        {/* Presentation Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="space-y-4 max-w-4xl mx-auto"
        >
          <div className="text-xs sm:text-sm uppercase tracking-[0.25em] text-cyan-400 font-semibold flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Working Software System &amp; Project Dashboard</span>
            <Sparkles className="w-4 h-4" />
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            <span className="text-gradient-blue">AI & DATA SCIENCE POWERED</span>
            <br />
            <span className="text-white drop-shadow-sm">SMART ATTENDANCE SYSTEM</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed pt-2">
            A self-contained, real-time biometric identification system powered by{' '}
            <strong className="text-cyan-300 font-medium">OpenCV Deep Face Recognition</strong>,{' '}
            <strong className="text-blue-300 font-medium">FastAPI</strong>, and a local{' '}
            <strong className="text-emerald-300 font-medium">SQLite Database</strong>.
          </p>
        </motion.div>

        {/* Master Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-8"
        >
          <button
            onClick={() => scrollTo('live-system')}
            className="flex items-center gap-2 px-7 py-4 rounded-2xl font-extrabold text-sm sm:text-base bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white shadow-xl shadow-blue-500/25 transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Open System Console</span>
          </button>

          <button
            onClick={() => scrollTo('flow')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-blue-500/30 hover:border-blue-400/60 shadow-md backdrop-blur-sm transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>View System Flow</span>
          </button>

          <button
            onClick={() => scrollTo('abstract')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-600 shadow-md backdrop-blur-sm transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            <Database className="w-4 h-4 text-blue-400" />
            <span>Project Report</span>
          </button>
        </motion.div>

        {/* Quick Specs Badges */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto mt-10 text-left"
        >
          <div className="glass-card p-3.5 sm:p-4 rounded-xl border border-cyan-500/30">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-1">
              <Cpu className="w-4 h-4" />
              <span>Vision AI</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-white">OpenCV YuNet + SFace</div>
            <div className="text-xs text-slate-400">128-d deep facial embeddings</div>
          </div>

          <div className="glass-card p-3.5 sm:p-4 rounded-xl border border-emerald-500/30">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
              <Database className="w-4 h-4" />
              <span>Database</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-white">Local SQLite 3</div>
            <div className="text-xs text-slate-400">`attendance.db` auto-created</div>
          </div>

          <div className="glass-card p-3.5 sm:p-4 rounded-xl border border-blue-500/30">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Backend API</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-white">Python FastAPI</div>
            <div className="text-xs text-slate-400">Low latency REST services</div>
          </div>

          <div className="glass-card p-3.5 sm:p-4 rounded-xl border border-purple-500/30">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Institution</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-white">Sahyadri Poly.</div>
            <div className="text-xs text-slate-400">Sawarde • Est. 1984</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
