import React from 'react';
import { motion } from 'framer-motion';
import { Building, Award, MapPin, Calendar, Sparkles, GraduationCap } from 'lucide-react';
import logoImg from '../assets/college-logo.png';
import { PROJECT_INFO } from '../data/projectData';

export const CollegeInfo: React.FC = () => {
  return (
    <section id="college" className="py-20 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Building className="w-3.5 h-3.5" />
            <span>Academic Institution</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Institutional Profile
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Dedicated academic project developed for Sahyadri Polytechnic, Sawarde.
          </p>
        </div>

        {/* Main College Card */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card p-8 sm:p-12 rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#09152b] via-[#0b172e] to-[#070e1c] max-w-4xl mx-auto shadow-2xl relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
            {/* College Official Seal / Logo */}
            <div className="relative flex-shrink-0 group">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 opacity-40 blur-lg group-hover:opacity-75 transition duration-500" />
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-2xl bg-[#091527] border border-blue-500/40 p-3 flex items-center justify-center shadow-2xl">
                <img
                  src={logoImg}
                  alt="Sahyadri Polytechnic Sawarde Official Logo"
                  className="w-full h-full object-contain drop-shadow-md"
                />
              </div>
            </div>

            {/* College Details */}
            <div className="space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-500/30 text-cyan-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Premier Technical Polytechnic Institute</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                {PROJECT_INFO.college}
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                Sahyadri Polytechnic, Sawarde is dedicated to providing excellence in technical education, fostering engineering problem-solving, and encouraging cutting-edge student innovation in Artificial Intelligence, Computer Vision, and Data Science.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>Sawarde, Dist. Ratnagiri, Maharashtra</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  <span>Established: 1984 (स्थापना १९८४)</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <GraduationCap className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span>Capstone Project Presentation</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Award className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Academic Year {PROJECT_INFO.academicYear}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
