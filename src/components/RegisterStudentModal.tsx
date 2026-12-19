import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Camera,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  UserPlus,
  RotateCcw,
  User,
  Hash,
  Building2,
  Calendar,
  Mail,
  Check,
  Info,
  Sliders,
  PowerOff,
  Activity,
  Layers,
} from 'lucide-react';
import { api, FrameVerificationResult, OFFICIAL_DEPARTMENTS_LIST, VALID_YEARS_LIST, StudentRecord } from '../services/api';
import { useCamera } from '../hooks/useCamera';

interface RegisterStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStudentRegistered: () => void;
  reRegisterStudent?: StudentRecord | null;
}

interface PoseStep {
  id: number;
  label: string;
  instruction: string;
  image: string | null;
  verified: boolean;
  verification?: FrameVerificationResult;
}

export const RegisterStudentModal: React.FC<RegisterStudentModalProps> = ({
  isOpen,
  onClose,
  onStudentRegistered,
  reRegisterStudent = null,
}) => {
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Computer Engineering');
  const [customDept, setCustomDept] = useState('');
  const [isCustomDept, setIsCustomDept] = useState(false);
  const [year, setYear] = useState<'1st Year' | '2nd Year' | '3rd Year'>('1st Year');
  const [studentEmail, setStudentEmail] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Guided 4-Pose Capture Workflow
  const [poses, setPoses] = useState<PoseStep[]>([
    { id: 1, label: 'Pose 1: Center / Frontal', instruction: 'Look straight into the camera', image: null, verified: false },
    { id: 2, label: 'Pose 2: Slight Left Angle', instruction: 'Turn your head slightly to the left', image: null, verified: false },
    { id: 3, label: 'Pose 3: Slight Right Angle', instruction: 'Turn your head slightly to the right', image: null, verified: false },
    { id: 4, label: 'Pose 4: Natural Expression', instruction: 'Look forward with a natural expression', image: null, verified: false },
  ]);

  const [activePoseIdx, setActivePoseIdx] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredSummary, setRegisteredSummary] = useState<StudentRecord | null>(null);

  const {
    videoRef,
    cameraStatus,
    cameraReady,
    errorMessage: cameraError,
    diagnostics,
    startCamera,
    stopCamera,
    captureFrame,
  } = useCamera();

  // Populate data if in Re-registration mode
  useEffect(() => {
    if (reRegisterStudent) {
      setName(reRegisterStudent.name);
      setRollNumber(reRegisterStudent.roll_number);
      if (OFFICIAL_DEPARTMENTS_LIST.includes(reRegisterStudent.department)) {
        setDepartment(reRegisterStudent.department);
        setIsCustomDept(false);
      } else {
        setDepartment('Other');
        setCustomDept(reRegisterStudent.department);
        setIsCustomDept(true);
      }
      setYear((reRegisterStudent.year as any) || '1st Year');
      setStudentEmail(reRegisterStudent.student_email || '');
      setParentEmail(reRegisterStudent.parent_email || '');
    }
  }, [reRegisterStudent]);

  // Lifecycle when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      resetForm();
    }
  }, [isOpen, startCamera, stopCamera]);

  const resetForm = () => {
    if (!reRegisterStudent) {
      setName('');
      setRollNumber('');
      setDepartment('Computer Engineering');
      setCustomDept('');
      setIsCustomDept(false);
      setYear('1st Year');
      setStudentEmail('');
      setParentEmail('');
    }
    setPoses([
      { id: 1, label: 'Pose 1: Center / Frontal', instruction: 'Look straight into the camera', image: null, verified: false },
      { id: 2, label: 'Pose 2: Slight Left Angle', instruction: 'Turn your head slightly to the left', image: null, verified: false },
      { id: 3, label: 'Pose 3: Slight Right Angle', instruction: 'Turn your head slightly to the right', image: null, verified: false },
      { id: 4, label: 'Pose 4: Natural Expression', instruction: 'Look forward with a natural expression', image: null, verified: false },
    ]);
    setActivePoseIdx(0);
    setErrorMessage(null);
    setRegisteredSummary(null);
    setIsSubmitting(false);
  };

  // Capture current video frame and verify face with YuNet
  const handleCapturePose = async () => {
    if (!cameraReady) {
      setErrorMessage('Camera is not ready yet. Please wait until video stream is active.');
      return;
    }

    const dataUrl = captureFrame();
    if (!dataUrl) {
      setErrorMessage('Failed to capture frame from webcam. Please check camera status.');
      return;
    }

    setErrorMessage(null);
    setIsVerifying(true);

    try {
      // Real-time backend YuNet face detection & SFace crop extraction
      const verifyRes = await api.verifyFrame(dataUrl);

      if (!verifyRes.detected) {
        setErrorMessage(`Pose ${activePoseIdx + 1}: ${verifyRes.message}`);
        setIsVerifying(false);
        return;
      }

      // Update pose record with verified image
      const updatedPoses = [...poses];
      updatedPoses[activePoseIdx] = {
        ...updatedPoses[activePoseIdx],
        image: dataUrl,
        verified: true,
        verification: verifyRes,
      };
      setPoses(updatedPoses);

      // Advance to next pose or remain on last
      if (activePoseIdx < poses.length - 1) {
        setActivePoseIdx((prev) => prev + 1);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Face detection verification failed on backend.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleRetakePose = (index: number) => {
    const updated = [...poses];
    updated[index] = {
      ...updated[index],
      image: null,
      verified: false,
      verification: undefined,
    };
    setPoses(updated);
    setActivePoseIdx(index);
    setErrorMessage(null);
  };

  const handleDepartmentChange = (val: string) => {
    if (val === '__custom__') {
      setIsCustomDept(true);
      setDepartment('Other');
    } else {
      setIsCustomDept(false);
      setDepartment(val);
    }
  };

  const validateForm = (): boolean => {
    if (!name.trim() || name.trim().length < 2) {
      setErrorMessage('Student Name is required (minimum 2 characters).');
      return false;
    }
    if (!rollNumber.trim()) {
      setErrorMessage('Roll Number / Student ID is required.');
      return false;
    }
    const finalDept = isCustomDept ? customDept.trim() : department.trim();
    if (!finalDept) {
      setErrorMessage('Department is required.');
      return false;
    }
    if (!VALID_YEARS_LIST.includes(year)) {
      setErrorMessage("Year must be '1st Year', '2nd Year', or '3rd Year'.");
      return false;
    }
    if (!studentEmail.trim() || !studentEmail.includes('@') || !studentEmail.includes('.')) {
      setErrorMessage('Valid Student Gmail / Email address is required.');
      return false;
    }
    if (!parentEmail.trim() || !parentEmail.includes('@') || !parentEmail.includes('.')) {
      setErrorMessage('Valid Parent Gmail / Email address is required.');
      return false;
    }

    const verifiedCount = poses.filter((p) => p.verified && p.image).length;
    if (verifiedCount < 1) {
      setErrorMessage('Please capture at least 1 verified facial pose before submitting registration.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    const validImages = poses.filter((p) => p.verified && p.image).map((p) => p.image as string);
    const finalDept = isCustomDept ? customDept.trim() : department.trim();

    try {
      if (reRegisterStudent) {
        // Update Face only
        await api.updateStudentFace(reRegisterStudent.id, validImages);
        // Also update academic fields
        const updated = await api.updateStudent(reRegisterStudent.id, {
          name: name.trim(),
          roll_number: rollNumber.trim(),
          department: finalDept,
          year,
          student_email: studentEmail.trim(),
          parent_email: parentEmail.trim(),
        });
        setRegisteredSummary(updated);
      } else {
        // Full new student registration
        const registered = await api.registerStudent({
          name: name.trim(),
          roll_number: rollNumber.trim(),
          department: finalDept,
          year,
          student_email: studentEmail.trim(),
          parent_email: parentEmail.trim(),
          face_images: validImages,
        });
        setRegisteredSummary(registered);
      }
      onStudentRegistered();
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please review errors and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifiedCount = poses.filter((p) => p.verified).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-4xl bg-slate-900 border border-blue-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border-b border-blue-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/30 border border-blue-400/40 text-cyan-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>{reRegisterStudent ? 'Re-register Biometric Face & Profile' : 'Enroll Student & Facial Biometrics'}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-950 text-cyan-400 border border-blue-800">
                  YuNet + SFace
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Sahyadri Polytechnic, Sawarde • Academic Enrollment &amp; Automated Attendance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDiagnostics(!showDiagnostics)}
              className={`p-2 rounded-xl text-xs border transition-colors flex items-center gap-1.5 ${
                showDiagnostics
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
              }`}
              title="Toggle Camera Diagnostics"
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Diagnostics</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Registration Success Banner / Summary */}
          <AnimatePresence>
            {registeredSummary && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-2xl bg-emerald-950/80 border-2 border-emerald-500/60 shadow-xl space-y-4"
              >
                <div className="flex items-center gap-3 text-emerald-300">
                  <div className="p-2 rounded-xl bg-emerald-900 border border-emerald-400">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-white tracking-wide">
                      Student Registered Successfully ✓
                    </h4>
                    <p className="text-xs text-emerald-200/80 font-mono">
                      Database record persisted to SQLite attendance.db &amp; SFace features trained.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-xs font-mono">
                  <div>
                    <span className="text-slate-400">Student Name:</span>{' '}
                    <strong className="text-white">{registeredSummary.name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Roll Number:</span>{' '}
                    <strong className="text-cyan-300">{registeredSummary.roll_number}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Department:</span>{' '}
                    <strong className="text-slate-200">{registeredSummary.department}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Year:</span>{' '}
                    <strong className="text-amber-300">{registeredSummary.year}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Student Email:</span>{' '}
                    <strong className="text-slate-300">{registeredSummary.student_email || '—'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Parent Email:</span>{' '}
                    <strong className="text-slate-300">{registeredSummary.parent_email || '—'}</strong>
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span>
                      <span className="text-slate-400">Face Registration:</span>{' '}
                      <strong className="text-emerald-400">Completed (128-d SFace Vector)</strong>
                    </span>
                    <button
                      onClick={onClose}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
                    >
                      Done / Close
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Camera Diagnostics Panel */}
          {showDiagnostics && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30 font-mono text-[11px] text-slate-300 space-y-2">
              <div className="flex items-center justify-between text-cyan-400 font-bold">
                <span>WEBCAM &amp; BROWSER HARDWARE TELEMETRY</span>
                <span>Ready State: {diagnostics.readyState}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-400">
                <div>Status: <span className="text-white">{cameraStatus}</span></div>
                <div>Ready: <span className={cameraReady ? 'text-emerald-400' : 'text-amber-400'}>{String(cameraReady)}</span></div>
                <div>Stream Resolution: <span className="text-white">{diagnostics.videoWidth} x {diagnostics.videoHeight}</span></div>
                <div>Hardware Track: <span className="text-white truncate" title={diagnostics.trackLabel}>{diagnostics.trackLabel}</span></div>
              </div>
            </div>
          )}

          {/* Camera Permission / Error Warning */}
          {cameraError && (
            <div className="p-4 rounded-2xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <strong className="font-bold block">Camera Error:</strong>
                <span>{cameraError}</span>
              </div>
              <button
                type="button"
                onClick={startCamera}
                className="px-3 py-1.5 rounded-lg bg-red-800 hover:bg-red-700 text-white font-bold text-xs"
              >
                Retry
              </button>
            </div>
          )}

          {/* General Form Error */}
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-amber-950/70 border border-amber-500/50 text-amber-200 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 2-Column Layout: Form Information & Live Camera Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Academic & Contact Metadata Form */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3.5">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                  <User className="w-3.5 h-3.5" />
                  <span>Student Academic Credentials</span>
                </h4>

                {/* Student Full Name */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Student Full Name <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Aditi Nitin Rajemahadik"
                      required
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Roll Number / Student ID */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Roll Number / Student ID <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="e.g., SP-2026-CS-042"
                      required
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Department Dropdown */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Department <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={isCustomDept ? '__custom__' : department}
                      onChange={(e) => handleDepartmentChange(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
                    >
                      {OFFICIAL_DEPARTMENTS_LIST.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                      <option value="__custom__">+ Enter Custom Department...</option>
                    </select>
                  </div>
                  {isCustomDept && (
                    <input
                      type="text"
                      value={customDept}
                      onChange={(e) => setCustomDept(e.target.value)}
                      placeholder="Specify custom department name..."
                      className="w-full mt-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/50 text-white text-xs focus:outline-none"
                    />
                  )}
                </div>

                {/* Year Dropdown */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Academic Year <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value as any)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 cursor-pointer font-bold text-amber-300"
                    >
                      {VALID_YEARS_LIST.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Student Gmail */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Student Gmail / Email <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="student.name@gmail.com"
                      required
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Parent Gmail */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Parent Gmail / Email <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      placeholder="parent.guardian@gmail.com"
                      required
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

              {/* Verified Poses Mini Summary */}
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Captured Poses Verified:</span>
                <span className="font-mono font-bold text-cyan-300">
                  {verifiedCount} / {poses.length} Completed
                </span>
              </div>
            </div>

            {/* Right: Camera Feed & Multi-Pose Guided HUD */}
            <div className="lg:col-span-7 space-y-4">
              {/* Camera Container */}
              <div className="relative aspect-[4/3] rounded-2xl bg-black border-2 border-blue-500/40 overflow-hidden shadow-2xl flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {/* Reticle / Face Guide Overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-48 h-60 sm:w-56 sm:h-72 border-2 border-dashed border-cyan-400/70 rounded-full flex flex-col items-center justify-between p-4 bg-cyan-500/5 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                    <span className="text-[10px] font-mono text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded-full">
                      Face Reticle
                    </span>
                    <span className="text-[10px] font-mono text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded-full">
                      YuNet Active
                    </span>
                  </div>
                </div>

                {/* Top Overlay Banner */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-950/85 backdrop-blur-sm border border-slate-700 text-xs font-mono">
                    <span className={`w-2 h-2 rounded-full ${cameraReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                    <span className="text-white">{cameraReady ? 'Live Camera Active' : 'Initializing...'}</span>
                  </div>

                  <div className="px-3 py-1 rounded-xl bg-blue-950/85 backdrop-blur-sm border border-blue-500/40 text-cyan-300 text-xs font-mono">
                    {poses[activePoseIdx]?.label}
                  </div>
                </div>

                {/* Bottom Instruction Bar */}
                <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-700 text-center text-xs text-cyan-300 font-medium">
                  {poses[activePoseIdx]?.instruction}
                </div>
              </div>

              {/* 4 Poses Thumbnail Strip */}
              <div className="grid grid-cols-4 gap-2">
                {poses.map((pose, idx) => (
                  <div
                    key={pose.id}
                    onClick={() => setActivePoseIdx(idx)}
                    className={`p-2 rounded-xl border cursor-pointer transition-all ${
                      activePoseIdx === idx
                        ? 'bg-blue-950/90 border-cyan-400 shadow-md scale-102'
                        : pose.verified
                        ? 'bg-emerald-950/40 border-emerald-500/40'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="aspect-square rounded-lg bg-slate-900 overflow-hidden flex items-center justify-center relative mb-1.5">
                      {pose.image ? (
                        <img src={pose.image} alt={pose.label} className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-4 h-4 text-slate-600" />
                      )}

                      {pose.verified && (
                        <span className="absolute top-1 right-1 p-0.5 rounded-full bg-emerald-500 text-white shadow">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] font-mono text-center truncate text-slate-300">
                      Pose {pose.id}
                    </div>

                    {pose.image && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRetakePose(idx);
                        }}
                        className="w-full mt-1 py-0.5 rounded text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 text-center"
                      >
                        Retake
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Camera Actions Bar */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleCapturePose}
                  disabled={!cameraReady || isVerifying || isSubmitting}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white shadow-lg transition-all active:scale-98"
                >
                  <Camera className="w-4 h-4" />
                  <span>
                    {isVerifying ? 'Verifying with YuNet AI...' : `Capture Face (${poses[activePoseIdx]?.label})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Reset all poses"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>All fields and biometric facial embeddings are stored securely in SQLite attendance.db</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || verifiedCount === 0}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-40 text-white shadow-xl transition-all active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving to SQLite...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{reRegisterStudent ? 'Update Student' : 'Register Student'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
