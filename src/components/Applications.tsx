import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, School, ClipboardCheck, Building2 } from 'lucide-react';
import { APPLICATIONS_DATA } from '../data/projectData';

export const Applications: React.FC = () => {
  const iconMap: Record<string, React.ElementType> = {
    GraduationCap,
    School,
    ClipboardCheck,
    Building2,
  };

  return (
    <section id="applications" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Deployment Domains</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Real-World Applications
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Versatile application scenarios spanning technical colleges, examination centers, and institutional auditoriums.
          </p>
        </div>

        {/* Applications 4-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {APPLICATIONS_DATA.map((app, idx) => {
            const Icon = iconMap[app.icon] || GraduationCap;
            return (
              <motion.div
                key={app.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-card glass-card-hover p-6 sm:p-7 rounded-2xl border border-blue-500/20 bg-slate-900/40 flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-blue-950 text-cyan-400 border border-blue-500/30 flex-shrink-0 shadow-inner">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1.5">
                    {app.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {app.description}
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
