import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { LiveSystemDashboard } from './components/LiveSystemDashboard';
import { ProjectOverview } from './components/ProjectOverview';
import { Abstract } from './components/Abstract';
import { Introduction } from './components/Introduction';
import { ProblemStatement } from './components/ProblemStatement';
import { ExistingSystem } from './components/ExistingSystem';
import { ProposedSystem } from './components/ProposedSystem';
import { Objectives } from './components/Objectives';
import { Architecture } from './components/Architecture';
import { FlowDiagram } from './components/FlowDiagram';
import { Modules } from './components/Modules';
import { Features } from './components/Features';
import { Technologies } from './components/Technologies';
import { Requirements } from './components/Requirements';
import { Advantages } from './components/Advantages';
import { Applications } from './components/Applications';
import { Results } from './components/Results';
import { FutureScope } from './components/FutureScope';
import { Conclusion } from './components/Conclusion';
import { CollegeInfo } from './components/CollegeInfo';
import { Footer } from './components/Footer';
import { ArrowUp } from 'lucide-react';

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(currentProgress);
      }
      setShowBackToTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#060c18] text-slate-100 relative selection:bg-blue-600 selection:text-white">
      {/* Scroll Progress Bar at the Top */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-transparent z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content Sections */}
      <main>
        <Hero />
        
        {/* Core Working Software Console */}
        <LiveSystemDashboard />

        {/* Academic Documentation & Presentation Sections */}
        <FlowDiagram />
        <Architecture />
        <Modules />
        <ProjectOverview />
        <Abstract />
        <Introduction />
        <ProblemStatement />
        <ExistingSystem />
        <ProposedSystem />
        <Objectives />
        <Features />
        <Technologies />
        <Requirements />
        <Advantages />
        <Applications />
        <Results />
        <FutureScope />
        <Conclusion />
        <CollegeInfo />
      </main>

      {/* Footer */}
      <Footer />

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-blue-600/90 hover:bg-blue-500 text-white shadow-xl shadow-blue-900/50 border border-blue-400/40 backdrop-blur-md transition-all duration-300 animate-in fade-in zoom-in"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

export default App;
