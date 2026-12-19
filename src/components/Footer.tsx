import React from 'react';
import { ArrowUp, Sparkles, ShieldCheck } from 'lucide-react';
import logoImg from '../assets/college-logo.png';
import { PROJECT_INFO } from '../data/projectData';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#040812] border-t border-blue-950/80 pt-16 pb-12 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: College & Logo */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/5 p-1 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
                <img
                  src={logoImg}
                  alt="Sahyadri Polytechnic Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-base font-bold text-white tracking-tight">
                  {PROJECT_INFO.college}
                </div>
                <div className="text-xs text-cyan-400 font-medium tracking-wider">
                  SAWARDE, RATNAGIRI • PROJECT PRESENTATION
                </div>
              </div>
            </div>

            <p className="text-slate-400 max-w-md leading-relaxed">
              <strong>{PROJECT_INFO.title}</strong> — A comprehensive final year technical project unifying OpenCV biometric computer vision, real-time MySQL database transaction logs, and an automated &lt; 75% examination ineligibility notification engine.
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              Presentation Sections
            </div>
            <ul className="space-y-2">
              {['home', 'overview', 'abstract', 'objectives', 'architecture', 'flow'].map((id) => (
                <li key={id}>
                  <button
                    onClick={() => scrollTo(id)}
                    className="hover:text-cyan-400 transition-colors capitalize text-slate-400"
                  >
                    {id}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Modules & Tech */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              System Modules
            </div>
            <ul className="space-y-2">
              {['modules', 'demo', 'features', 'technologies', 'future', 'college'].map((id) => (
                <li key={id}>
                  <button
                    onClick={() => scrollTo(id)}
                    className="hover:text-cyan-400 transition-colors capitalize text-slate-400"
                  >
                    {id === 'demo' ? 'Live Simulator' : id}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-slate-400 text-center sm:text-left">
            © 2026 {PROJECT_INFO.college}. All Rights Reserved.
            <span className="block sm:inline sm:ml-2 text-slate-400">
              Department of Data Science / Computer Engineering
            </span>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
          </button>
        </div>
      </div>
    </footer>
  );
};
