import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, ShieldCheck, Play, Users, Table, FileText } from 'lucide-react';
import logoImg from '../assets/college-logo.png';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'live-system', label: 'Live System', highlight: true },
    { id: 'flow', label: 'Workflow' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'modules', label: 'Modules' },
    { id: 'technologies', label: 'Technologies' },
    { id: 'abstract', label: 'Report Abstract' },
    { id: 'college', label: 'College' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Detect active section
      const sections = navLinks.map((link) => document.getElementById(link.id));
      const scrollPosition = window.scrollY + 220;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(navLinks[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#060c18]/95 backdrop-blur-md border-b border-blue-900/40 shadow-2xl py-2.5'
          : 'bg-[#060c18]/70 backdrop-blur-sm py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo & Name */}
          <button
            onClick={() => scrollTo('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-white/5 p-1 border border-blue-500/30 flex items-center justify-center group-hover:border-blue-400 transition-colors">
              <img
                src={logoImg}
                alt="Sahyadri Polytechnic Sawarde Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-sm sm:text-base font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                SAHYADRI POLYTECHNIC
              </div>
              <div className="text-xs text-cyan-400 font-medium tracking-wider">
                SAWARDE • ATTENDANCE SYSTEM
              </div>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className={`px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all ${
                  activeSection === link.id
                    ? 'text-cyan-400 bg-blue-950/80 border border-cyan-500/40 shadow-sm'
                    : link.highlight
                    ? 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                {link.label}
              </button>
            ))}

            <button
              onClick={() => scrollTo('live-system')}
              className="ml-2 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg shadow-blue-500/25 transition-all active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Launch Live System</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800/60 text-slate-300 hover:text-white hover:bg-slate-700/60 border border-slate-700 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0a1426] border-b border-blue-900/50 px-4 pt-3 pb-6 shadow-2xl space-y-1 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-left ${
                  activeSection === link.id
                    ? 'text-cyan-400 bg-blue-950/80 border border-cyan-500/40 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <span>{link.label}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            ))}
          </div>

          <button
            onClick={() => scrollTo('live-system')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Open Working System Console</span>
          </button>
        </div>
      )}
    </nav>
  );
};
