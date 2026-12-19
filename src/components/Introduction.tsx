import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, CheckCircle2, ShieldAlert, Cpu, ArrowRight } from 'lucide-react';
import { INTRODUCTION_DATA } from '../data/projectData';

export const Introduction: React.FC = () => {
  return (
    <section id="introduction" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Academic Background</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Introduction & Motivation
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Addressing classroom administrative inefficiencies through modern computer vision and intelligent data pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Academic Text Blocks */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-5 text-slate-300 text-sm sm:text-base leading-relaxed"
          >
            <div className="glass-card p-6 sm:p-7 rounded-2xl border border-blue-500/20 bg-slate-900/50 space-y-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Digital Transformation in Academia</span>
              </div>
              <p>
                {INTRODUCTION_DATA.paragraphs[0]}
              </p>
              <p className="text-slate-200">
                {INTRODUCTION_DATA.paragraphs[1]}
              </p>
            </div>

            <div className="glass-card p-6 sm:p-7 rounded-2xl border border-blue-500/20 bg-slate-900/50 space-y-4">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
                <Cpu className="w-4 h-4" />
                <span>The Automated Vision Solution</span>
              </div>
              <p>
                {INTRODUCTION_DATA.paragraphs[2]}
              </p>
              <p className="text-slate-200">
                {INTRODUCTION_DATA.paragraphs[3]}
              </p>
            </div>
          </motion.div>

          {/* Right Column: Comparative Feature Highlights */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 space-y-4"
          >
            {/* The Paradigm Shift Card */}
            <div className="glass-card p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-blue-950/40 to-slate-900/80 relative">
              <h3 className="text-base sm:text-lg font-bold text-white mb-4 flex items-center justify-between">
                <span>The Modern Paradigm Shift</span>
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  AI-Powered
                </span>
              </h3>

              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                  <div className="p-1.5 rounded-lg bg-red-950/60 text-red-400 mt-0.5">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="text-slate-400 font-medium">Traditional Methods</div>
                    <div className="text-slate-200 font-semibold">10-15 mins manual roll call, proxy vulnerability, delayed defaulter notice.</div>
                  </div>
                </div>

                <div className="flex justify-center my-1">
                  <ArrowRight className="w-5 h-5 text-cyan-400 rotate-90 sm:rotate-0" />
                </div>

                <div className="p-3 rounded-xl bg-blue-950/50 border border-blue-500/40 flex items-start gap-3 shadow-lg">
                  <div className="p-1.5 rounded-lg bg-emerald-950/60 text-emerald-400 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="text-cyan-400 font-medium">Smart Attendance Solution</div>
                    <div className="text-white font-semibold">Instant OpenCV facial recognition, real-time MySQL logging, and automated &lt;75% email alerts.</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 text-xs text-slate-400 leading-normal">
                {INTRODUCTION_DATA.paragraphs[4]}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
