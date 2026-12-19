import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, Terminal, Cpu, Database, Mail, BarChart3, Filter } from 'lucide-react';
import { TECHNOLOGIES_DATA } from '../data/projectData';

export const Technologies: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = [
    'All',
    'Programming & GUI',
    'AI & Computer Vision',
    'Algorithms & ML',
    'Database',
    'Communication & Reporting'
  ];

  const filteredTech = selectedCategory === 'All'
    ? TECHNOLOGIES_DATA
    : TECHNOLOGIES_DATA.filter((t) => t.category === selectedCategory);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Programming & GUI':
        return Terminal;
      case 'AI & Computer Vision':
        return Cpu;
      case 'Algorithms & ML':
        return Code2;
      case 'Database':
        return Database;
      case 'Communication & Reporting':
        return Mail;
      default:
        return Code2;
    }
  };

  return (
    <section id="technologies" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Code2 className="w-3.5 h-3.5" />
            <span>Tech Stack & Libraries</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Technologies & Tools Used
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Documented tools extracted strictly from Section 5.0 (Page 13) of the project report.
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 border border-blue-400/40'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tech Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTech.map((tech, idx) => {
            const Icon = getCategoryIcon(tech.category);
            return (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="glass-card glass-card-hover p-6 rounded-2xl border border-blue-500/20 bg-slate-900/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-blue-950/80 text-cyan-400 border border-blue-500/30">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-700">
                      {tech.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1">
                    {tech.name}
                  </h3>
                  <div className="text-xs font-semibold text-blue-300/80 mb-3">
                    {tech.role}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {tech.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                  Category: <span className="text-slate-300 font-medium">{tech.category}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
