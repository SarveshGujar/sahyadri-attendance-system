import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Camera, Mail, Database, BarChart3, Play, CheckCircle2, AlertTriangle, RefreshCw, Send, User, Check, Clock } from 'lucide-react';
import { PROJECT_INFO } from '../data/projectData';

export const InteractiveDemo: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'recognition' | 'email' | 'database' | 'dashboard'>('recognition');
  const [isScanning, setIsScanning] = useState(false);
  const [recognitionResult, setRecognitionResult] = useState<any>(null);
  const [simulatedAttendancePercent, setSimulatedAttendancePercent] = useState<number>(68);
  const [emailSent, setEmailSent] = useState(false);

  const sampleStudents = [
    {
      prn: "202301300078",
      rollNo: "60",
      name: "Sample Candidate A",
      department: "Data Science",
      course: "Third Year",
      semester: "Semester-5",
      attendance: 84,
      status: "Present",
      time: "09:15:22 AM"
    },
    {
      prn: "202301300045",
      rollNo: "55",
      name: "Sample Candidate B",
      department: "Computer Science",
      course: "Second Year",
      semester: "Semester-3",
      attendance: 68,
      status: "Defaulter (<75%)",
      time: "09:16:04 AM"
    },
    {
      prn: "202301300092",
      rollNo: "77",
      name: "Sample Candidate C",
      department: "Artificial Intelligence",
      course: "Second Year",
      semester: "Semester-3",
      attendance: 92,
      status: "Present",
      time: "09:17:40 AM"
    }
  ];

  const runFaceScan = () => {
    setIsScanning(true);
    setRecognitionResult(null);
    setTimeout(() => {
      setIsScanning(false);
      setRecognitionResult({
        name: "Verified Student (PRN: 202301300078)",
        rollNo: "60",
        department: "Department of Data Science",
        confidence: "94.8% Match (SVM)",
        timestamp: new Date().toLocaleTimeString(),
        status: "Logged in MySQL DB (`student_db.attendance`)"
      });
    }, 1800);
  };

  const handleSendEmailSimulation = () => {
    setEmailSent(true);
    setTimeout(() => {
      setEmailSent(false);
    }, 3500);
  };

  return (
    <section id="demo" className="py-20 bg-[#070e1c] relative border-t border-b border-blue-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Interactive System Simulator</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Live System Demonstration
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Interactive software simulation demonstrating OpenCV facial recognition, MySQL transactional logging, and the automated 75% threshold Auto-Mail alert engine.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
          <button
            onClick={() => setActiveTab('recognition')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'recognition'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 border border-blue-400/40'
                : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>1. Face Recognition Feed</span>
          </button>

          <button
            onClick={() => setActiveTab('email')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'email'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/20 border border-amber-400/40'
                : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>2. &lt; 75% Auto-Mail Engine</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'database'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 border border-indigo-400/40'
                : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>3. MySQL `student_db` Logs</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 border border-emerald-400/40'
                : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>4. Visual Analytics</span>
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-blue-500/30 bg-[#09152a]/95 shadow-2xl max-w-5xl mx-auto min-h-[420px]">
          <AnimatePresence mode="wait">
            {/* 1. Face Recognition Tab */}
            {activeTab === 'recognition' && (
              <motion.div
                key="recognition"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-7">
                  <div className="relative rounded-2xl overflow-hidden border border-cyan-500/40 bg-slate-950 aspect-video flex items-center justify-center p-4">
                    {/* Simulated Camera Feed Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40 pointer-events-none" />

                    {/* Top Overlay Bar */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-cyan-400 z-10">
                      <div className="flex items-center gap-2 bg-black/60 px-2.5 py-1 rounded-md border border-cyan-500/30">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        <span>LIVE STREAM: 1080p @ 30fps</span>
                      </div>
                      <div className="bg-black/60 px-2.5 py-1 rounded-md border border-cyan-500/30">
                        HAAR CASCADE: ACTIVE
                      </div>
                    </div>

                    {/* Facial Bounding Box Scanner */}
                    <div className="relative w-44 h-44 rounded-xl border-2 border-dashed border-cyan-400 flex flex-col items-center justify-center bg-cyan-950/20 backdrop-blur-[1px]">
                      {isScanning ? (
                        <div className="space-y-2 text-center">
                          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
                          <div className="text-[11px] font-mono text-cyan-300 font-bold">
                            EXTRACTING LBPH FEATURES...
                          </div>
                        </div>
                      ) : recognitionResult ? (
                        <div className="text-center space-y-1 p-2">
                          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                          <div className="text-[11px] font-bold text-white">RECOGNIZED</div>
                          <div className="text-[10px] text-cyan-300 font-mono">MATCH CONFIRMED</div>
                        </div>
                      ) : (
                        <div className="text-center space-y-1">
                          <User className="w-10 h-10 text-cyan-400/60 mx-auto" />
                          <div className="text-[10px] text-slate-400 font-mono">Align Face in Reticle</div>
                        </div>
                      )}

                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-cyan-400" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-cyan-400" />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-cyan-400" />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-cyan-400" />
                    </div>

                    {/* Trigger Button */}
                    <div className="absolute bottom-3 text-center z-10">
                      <button
                        onClick={runFaceScan}
                        disabled={isScanning}
                        className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg transition-all active:scale-95 disabled:opacity-50"
                      >
                        {isScanning ? 'Processing Live Video...' : 'Simulate Webcam Face Scan'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="text-xs font-bold uppercase text-cyan-400 tracking-wider">
                    Live Classification Payload:
                  </div>

                  {recognitionResult ? (
                    <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/40 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-emerald-400 font-bold">
                        <span>Classification Success</span>
                        <span>{recognitionResult.confidence}</span>
                      </div>
                      <div className="text-white font-semibold text-sm">
                        {recognitionResult.name}
                      </div>
                      <div className="text-slate-300">
                        Roll No: <span className="font-mono text-white">{recognitionResult.rollNo}</span>
                      </div>
                      <div className="text-slate-300">
                        Dept: <span className="text-white">{recognitionResult.department}</span>
                      </div>
                      <div className="text-slate-400 flex items-center gap-1 text-[11px] pt-1">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Logged at: {recognitionResult.timestamp}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-cyan-300 font-mono">
                        {recognitionResult.status}
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 text-xs text-slate-400 space-y-2">
                      <p>
                        Click <strong>"Simulate Webcam Face Scan"</strong> to trigger OpenCV frame capture, Haar Cascade face boundary localization, and the SVM/LBPH feature matching algorithm against registered records in MySQL.
                      </p>
                      <div className="text-[11px] text-slate-500 font-mono">
                        • Algorithm: Haar Cascade + SVM Classifier<br />
                        • Output: Automatic SQL Insert Transaction
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 2. Auto-Mail Tab */}
            {activeTab === 'email' && (
              <motion.div
                key="email"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-amber-500/30">
                  <div>
                    <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      Defaulter Threshold Slider
                    </div>
                    <div className="text-sm font-bold text-white">
                      Current Simulated Attendance: {simulatedAttendancePercent}%
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="40"
                      max="100"
                      value={simulatedAttendancePercent}
                      onChange={(e) => setSimulatedAttendancePercent(Number(e.target.value))}
                      className="w-44 accent-amber-400 cursor-pointer"
                    />
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      simulatedAttendancePercent < 75
                        ? 'bg-red-950 text-red-400 border border-red-800'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    }`}>
                      {simulatedAttendancePercent < 75 ? 'DEFAULTER (< 75%)' : 'ELIGIBLE (≥ 75%)'}
                    </span>
                  </div>
                </div>

                {/* Email Template Preview */}
                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                    <div>
                      <strong>From:</strong> attendance-alert@sahyadripolytechnic.edu.in
                    </div>
                    <div>
                      <strong>Auto-Trigger:</strong> Threshold Evaluation Daemon
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div><strong>To:</strong> student.ds@sahyadri.edu, guardian.contact@gmail.com</div>
                    <div className="text-white font-bold text-sm">
                      Subject: URGENT: Attendance Shortage &amp; Examination Ineligibility Notice
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 leading-relaxed space-y-2">
                    <p>Respected Parent / Student,</p>
                    <p>
                      This is an automated notification from the <strong>Smart Attendance System</strong> of <strong>SAHYADRI POLYTECHNIC, SAWARDE</strong>.
                    </p>
                    <p>
                      According to the central MySQL records, current attendance has dropped to{' '}
                      <strong className={simulatedAttendancePercent < 75 ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {simulatedAttendancePercent}%
                      </strong>
                      , which is {simulatedAttendancePercent < 75 ? 'BELOW' : 'ABOVE'} the institutional requirement of <strong>75%</strong>.
                    </p>
                    {simulatedAttendancePercent < 75 && (
                      <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/40 text-red-200 text-xs font-semibold">
                        ⚠️ WARNING: As per academic regulations, falling below 75% attendance makes the student INELIGIBLE for the upcoming final examination. Immediate attendance improvement and consultation with the Head of Department is required.
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400 pt-2">
                      Department of Data Science / Computer Engineering<br />
                      Sahyadri Polytechnic, Sawarde
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleSendEmailSimulation}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-all shadow-md"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{emailSent ? 'Email Dispatched via SMTP!' : 'Test Auto-Mail Dispatch'}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 3. Database Tab */}
            {activeTab === 'database' && (
              <motion.div
                key="database"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <div>
                    SQL Query: <span className="text-cyan-400">SELECT prn_no, roll_no, department, attendance_percent, status FROM student_db.student;</span>
                  </div>
                  <div className="text-emerald-400 flex items-center gap-1 font-semibold">
                    <Check className="w-3.5 h-3.5" />
                    <span>MySQL 8.0 Connected</span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/90 text-cyan-400 font-mono border-b border-slate-800">
                      <tr>
                        <th className="p-3">PRN Number</th>
                        <th className="p-3">Roll No</th>
                        <th className="p-3">Student Name</th>
                        <th className="p-3">Department</th>
                        <th className="p-3">Attendance</th>
                        <th className="p-3">Exam Eligibility</th>
                        <th className="p-3">Last Verified</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-950/60">
                      {sampleStudents.map((st) => (
                        <tr key={st.prn} className="hover:bg-slate-900/50 transition-colors">
                          <td className="p-3 font-mono text-cyan-300 font-semibold">{st.prn}</td>
                          <td className="p-3 font-mono">{st.rollNo}</td>
                          <td className="p-3 text-white font-medium">{st.name}</td>
                          <td className="p-3">{st.department}</td>
                          <td className="p-3">
                            <span className="font-bold text-white">{st.attendance}%</span>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              st.attendance >= 75
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-red-950 text-red-300 border border-red-800'
                            }`}>
                              {st.attendance >= 75 ? 'Eligible' : 'Ineligible (<75%)'}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-slate-400">{st.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 4. Analytics Tab */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                    <div className="text-xs text-slate-400">Total Registered Students</div>
                    <div className="text-2xl font-bold text-white mt-1">120</div>
                    <div className="text-[11px] text-cyan-400 mt-1">Classroom Capacity</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                    <div className="text-xs text-slate-400">Average Class Attendance</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-1">88.4%</div>
                    <div className="text-[11px] text-emerald-400/80 mt-1">Above 75% Target</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                    <div className="text-xs text-slate-400">Defaulter Students Alerted</div>
                    <div className="text-2xl font-bold text-amber-400 mt-1">8</div>
                    <div className="text-[11px] text-amber-400/80 mt-1">Auto-Mails Dispatched</div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">
                    Weekly Attendance Distribution Breakdown:
                  </div>

                  <div className="space-y-2">
                    {[
                      { day: 'Monday', percent: 92, count: '110 / 120' },
                      { day: 'Tuesday', percent: 89, count: '107 / 120' },
                      { day: 'Wednesday', percent: 86, count: '103 / 120' },
                      { day: 'Thursday', percent: 91, count: '109 / 120' },
                      { day: 'Friday', percent: 84, count: '101 / 120' },
                    ].map((d) => (
                      <div key={d.day} className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>{d.day}</span>
                          <span className="font-mono text-cyan-400">{d.percent}% ({d.count})</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                            style={{ width: `${d.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
