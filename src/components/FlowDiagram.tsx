import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GitCommit, Play, Pause, RotateCcw, Monitor, Database, Camera, Cpu, BarChart3, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { FLOW_DIAGRAM_STEPS } from '../data/projectData';
import flowchartReportImg from '../assets/report/flowchart-page10.jpg';

export const FlowDiagram: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showOriginalChart, setShowOriginalChart] = useState<boolean>(false);

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveStep((prev) => (prev >= 10 ? 1 : prev + 1));
      }, 2400);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const currentStepData = FLOW_DIAGRAM_STEPS.find((s) => s.step === activeStep) || FLOW_DIAGRAM_STEPS[0];

  const getStepIcon = (category: string) => {
    switch (category) {
      case 'Input':
        return Monitor;
      case 'Database':
        return Database;
      case 'Vision Engine':
        return Camera;
      case 'Logging & Analytics':
        return BarChart3;
      default:
        return Cpu;
    }
  };

  return (
    <section id="flow" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <GitCommit className="w-3.5 h-3.5" />
            <span>Execution Lifecycle</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            System Flow Diagram
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Recreated digital flow representing the exact 10-step sequence from Section 3.0 (Page 10) of the project report.
          </p>
        </div>

        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 p-4 rounded-2xl glass-card border border-blue-500/20 max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                isPlaying
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Walkthrough</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Auto-Play Sequence</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                setActiveStep(1);
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Reset to Step 1"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowOriginalChart(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/40 transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Original Report Diagram</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
            <span className="text-slate-400">Current Phase:</span>
            <span className="px-2.5 py-1 rounded bg-blue-950 text-cyan-400 font-bold border border-blue-800">
              Step {activeStep} of 10: {currentStepData.title}
            </span>
          </div>
        </div>

        {/* Interactive Step Explorer Card (Top Highlight) */}
        <motion.div
          key={activeStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-card p-6 sm:p-8 rounded-3xl border border-cyan-500/40 bg-gradient-to-r from-[#09152b] via-[#0d1f3d] to-[#070e1c] shadow-2xl max-w-5xl mx-auto mb-12"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-blue-900/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-400 flex items-center justify-center font-black text-xl shadow-inner">
                {activeStep < 10 ? `0${activeStep}` : activeStep}
              </div>
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  {currentStepData.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  {currentStepData.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={activeStep <= 1}
                onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
              >
                Previous Step
              </button>
              <button
                disabled={activeStep >= 10}
                onClick={() => setActiveStep((prev) => Math.min(10, prev + 1))}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white shadow-md transition-colors"
              >
                Next Step
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-400">Operational Purpose:</div>
              <p className="text-slate-200 leading-relaxed">{currentStepData.description}</p>
            </div>
            <div className="space-y-2 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-xs font-bold uppercase text-cyan-400">Technical Execution & Data Payload:</div>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">{currentStepData.details}</p>
            </div>
          </div>
        </motion.div>

        {/* 10-Step Interactive Node Map (Chronological Flow) */}
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {FLOW_DIAGRAM_STEPS.map((stepItem) => {
              const Icon = getStepIcon(stepItem.category);
              const isActive = activeStep === stepItem.step;
              const isPast = activeStep > stepItem.step;

              return (
                <button
                  key={stepItem.step}
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveStep(stepItem.step);
                  }}
                  className={`relative p-4 rounded-2xl text-left transition-all duration-300 flex flex-col justify-between h-36 ${
                    isActive
                      ? 'bg-blue-900/70 border-2 border-cyan-400 shadow-lg shadow-cyan-500/20 scale-[1.03] z-10'
                      : isPast
                      ? 'bg-slate-900/70 border border-emerald-500/30 text-slate-300 hover:border-blue-400/40'
                      : 'bg-slate-900/40 border border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      isActive ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {stepItem.step < 10 ? `0${stepItem.step}` : stepItem.step}
                    </span>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-300' : isPast ? 'text-emerald-400' : 'text-slate-500'}`} />
                  </div>

                  <div>
                    <div className={`text-xs font-bold leading-tight line-clamp-2 ${isActive ? 'text-white' : 'text-slate-300'}`}>
                      {stepItem.title}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 capitalize font-medium">
                      {stepItem.category}
                    </div>
                  </div>

                  {/* Active Indicator Bar */}
                  {isActive && (
                    <div className="absolute bottom-0 left-3 right-3 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal for viewing original report flowchart */}
        {showOriginalChart && (
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowOriginalChart(false)}
          >
            <div className="relative max-w-lg w-full bg-slate-900 rounded-2xl overflow-hidden border border-blue-500/40 p-4 shadow-2xl">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                <div className="text-sm font-bold text-white">Original Report Flowchart (Page 10)</div>
                <button
                  onClick={() => setShowOriginalChart(false)}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
                >
                  Close
                </button>
              </div>
              <div className="bg-white rounded-xl p-2 max-h-[75vh] overflow-y-auto">
                <img
                  src={flowchartReportImg}
                  alt="Original Report Flow Diagram"
                  className="w-full h-auto object-contain mx-auto"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
