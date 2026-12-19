import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Square,
  Camera,
  Database,
  Users,
  CalendarCheck,
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  UserCheck,
  RefreshCw,
  UserPlus,
  Table,
  Eye,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  Zap,
  MailCheck,
  Building2,
  Calendar,
  GraduationCap,
  UserX,
  PieChart,
} from 'lucide-react';
import {
  api,
  SystemHealth,
  DatabaseStatus,
  DashboardStatistics,
  RecognitionResult,
  StudentRecord,
  EmailSummary,
} from '../services/api';
import { RegisterStudentModal } from './RegisterStudentModal';
import { AttendanceRecordsView } from './AttendanceRecordsView';
import { StudentManagementView } from './StudentManagementView';
import { EmailSystemView } from './EmailSystemView';

export const LiveSystemDashboard: React.FC = () => {
  // Navigation & Sub-views
  const [activeTab, setActiveTab] = useState<'attendance' | 'records' | 'students' | 'email'>('attendance');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [reRegisterStudent, setReRegisterStudent] = useState<StudentRecord | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // System Health & Stats from SQLite Backend
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [dbStatus, setDbStatus] = useState<DatabaseStatus | null>(null);
  const [statistics, setStatistics] = useState<DashboardStatistics | null>(null);
  const [emailSummary, setEmailSummary] = useState<EmailSummary | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  // Live System State
  const [systemRunning, setSystemRunning] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraPermissionError, setCameraPermissionError] = useState<string | null>(null);
  const [recognitionStatus, setRecognitionStatus] = useState<string>('System Idle');
  const [lastRecognitionResult, setLastRecognitionResult] = useState<RecognitionResult | null>(null);
  const [lastMarkedNotice, setLastMarkedNotice] = useState<any>(null);

  // Video & Canvas references
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processingRef = useRef<boolean>(false);
  const loopIntervalRef = useRef<any>(null);

  // Cooldown tracker to prevent duplicate requests within seconds
  const lastMarkedStudentIdRef = useRef<number | null>(null);
  const lastMarkedTimeRef = useRef<number>(0);

  // Poll system health and comprehensive statistics from SQLite
  const loadSystemStats = async () => {
    try {
      const health = await api.getHealth();
      setSystemHealth(health);
      setDbStatus(health.database);
      setBackendOnline(true);
    } catch (err) {
      setBackendOnline(false);
      setDbStatus(null);
    }

    try {
      const stats = await api.getStatistics();
      setStatistics(stats);
    } catch (err) {
      // ignore
    }

    try {
      const mailStats = await api.getEmailSummary(10);
      setEmailSummary(mailStats);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    loadSystemStats();
    const interval = setInterval(loadSystemStats, 4000);
    return () => clearInterval(interval);
  }, [refreshKey]);

  // Clean up camera & loop on unmount
  useEffect(() => {
    return () => {
      stopSystem();
    };
  }, []);

  // START SYSTEM ACTION
  const startSystem = async () => {
    setCameraPermissionError(null);
    setLastMarkedNotice(null);
    setRecognitionStatus('Initializing Camera & AI Engine...');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setCameraActive(true);
      setSystemRunning(true);
      setRecognitionStatus('Scanning camera frames for faces...');

      // Start Recognition Frame Loop
      startFrameLoop();
    } catch (err: any) {
      console.error('Camera startup error:', err);
      setCameraPermissionError(
        'Camera access was denied or hardware is unavailable. Please grant camera permission to start face recognition.'
      );
      setSystemRunning(false);
      setCameraActive(false);
      setRecognitionStatus('Camera Error');
    }
  };

  // STOP SYSTEM ACTION
  const stopSystem = () => {
    if (loopIntervalRef.current) {
      clearInterval(loopIntervalRef.current);
      loopIntervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Clear overlay canvas
    if (overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }
    }

    setSystemRunning(false);
    setCameraActive(false);
    setRecognitionStatus('SYSTEM STOPPED — Attendance session ended.');
    setLastRecognitionResult(null);
  };

  // FRAME GRAB & RECOGNITION LOOP
  const startFrameLoop = () => {
    if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);

    loopIntervalRef.current = setInterval(async () => {
      if (processingRef.current || !videoRef.current || videoRef.current.readyState < 2) {
        return;
      }

      processingRef.current = true;

      try {
        const video = videoRef.current;
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          processingRef.current = false;
          return;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

        // Call FastAPI Face Recognition API
        const result = await api.recognizeFrame(dataUrl);
        setLastRecognitionResult(result);

        // Draw bounding boxes on overlay canvas
        drawBoundingBoxes(result, canvas.width, canvas.height);

        // If face matched, attempt to mark attendance in SQLite
        if (result.matches && result.matches.length > 0) {
          const matched = result.matches.find((m) => m.recognized && m.student_id);
          if (matched && matched.student_id) {
            handleStudentRecognized(matched);
          } else {
            setRecognitionStatus('Face detected — Unknown / unregistered student.');
          }
        } else {
          setRecognitionStatus('Searching for registered faces in live feed...');
        }
      } catch (err: any) {
        console.error('Recognition error:', err);
      } finally {
        processingRef.current = false;
      }
    }, 450);
  };

  // Draw real-time bounding boxes and labels over video
  const drawBoundingBoxes = (result: RecognitionResult, vidW: number, vidH: number) => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;

    overlay.width = vidW;
    overlay.height = vidH;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, vidW, vidH);

    result.matches.forEach((m) => {
      const { x, y, width, height } = m.box;

      if (m.recognized) {
        // Recognized Student: Emerald Green Box & HUD Label
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = 'rgba(6, 78, 59, 0.90)';
        ctx.fillRect(x, Math.max(0, y - 56), Math.max(210, width), 52);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillText(`✓ ${m.student_name}`, x + 8, Math.max(16, y - 36));

        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(`${m.department || ''} • ${m.year || ''}`, x + 8, Math.max(30, y - 20));

        ctx.fillStyle = '#6ee7b7';
        ctx.font = '10px monospace';
        ctx.fillText(`Roll: ${m.roll_number} | Match: ${m.confidence}%`, x + 8, Math.max(44, y - 6));
      } else {
        // Unrecognized / Unknown Face: Amber Box
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x, y, width, height);
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(120, 53, 15, 0.85)';
        ctx.fillRect(x, Math.max(0, y - 28), 120, 24);

        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText('Unknown Face', x + 6, Math.max(14, y - 12));
      }
    });
  };

  // Handle Attendance Marking Trigger & Email Dispatch
  const handleStudentRecognized = async (match: any) => {
    const now = Date.now();
    // Cooldown check (5 seconds per student)
    if (lastMarkedStudentIdRef.current === match.student_id && now - lastMarkedTimeRef.current < 5000) {
      return;
    }

    lastMarkedStudentIdRef.current = match.student_id;
    lastMarkedTimeRef.current = now;

    try {
      const res = await api.markAttendance(match.student_id);
      setLastMarkedNotice({
        success: res.success,
        duplicate: res.duplicate,
        message: res.message,
        name: match.student_name,
        roll: match.roll_number,
        department: match.department,
        year: match.year,
        time: res.record?.time || new Date().toLocaleTimeString(),
        confidence: match.confidence,
        email_status: res.email_status,
        student_email_status: res.email_details?.student_email_status,
        parent_email_status: res.email_details?.parent_email_status,
      });

      // Refresh real stats from SQLite
      loadSystemStats();
    } catch (err: any) {
      console.error('Failed to mark attendance:', err);
    }
  };

  // Workflow steps status evaluation
  const getWorkflowSteps = () => {
    return [
      { id: 1, name: 'User Interface', status: 'completed' },
      { id: 2, name: 'Database Connection', status: backendOnline && dbStatus?.status === 'connected' && dbStatus?.exists ? 'completed' : 'failed' },
      { id: 3, name: 'Facial Data Collection', status: (statistics?.total_students || 0) > 0 ? 'completed' : 'pending' },
      { id: 4, name: 'Application Interface', status: 'completed' },
      { id: 5, name: 'Start System', status: systemRunning ? 'active' : 'pending' },
      { id: 6, name: 'Face Recognition', status: systemRunning ? 'active' : 'pending' },
      { id: 7, name: 'Attendance Marked in SQLite', status: lastMarkedNotice ? 'completed' : systemRunning ? 'pending' : 'pending' },
      { id: 8, name: 'Automated Email Notification', status: lastMarkedNotice?.email_status ? 'completed' : systemRunning ? 'pending' : 'pending' },
      { id: 9, name: 'End System', status: !systemRunning && lastMarkedNotice ? 'completed' : 'pending' },
    ];
  };

  const workflowSteps = getWorkflowSteps();

  const handleOpenReRegister = (student: StudentRecord) => {
    setReRegisterStudent(student);
    setIsRegisterOpen(true);
  };

  const handleCloseRegisterModal = () => {
    setIsRegisterOpen(false);
    setReRegisterStudent(null);
  };

  return (
    <section id="live-system" className="py-12 bg-[#060c18] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header & Live Indicators Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 rounded-3xl glass-card border border-blue-500/30 bg-gradient-to-r from-[#09152b] via-[#0c1a35] to-[#070e1c] shadow-2xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sahyadri Polytechnic, Sawarde • Academic Attendance Control</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Face Recognition Attendance System
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Department &amp; Year-wise automated biometric attendance powered by SQLite &amp; OpenCV AI.
            </p>
          </div>

          {/* Live Dynamic Status Badges */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Database Status Badge */}
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                dbStatus?.status === 'connected'
                  ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/70 border-red-500/40 text-red-300'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  dbStatus?.status === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                }`}
              />
              <span>Database: {dbStatus?.status === 'connected' ? 'SQLite Connected' : 'DB Error'}</span>
            </div>

            {/* Camera Status Badge */}
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                cameraActive
                  ? 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Camera: {cameraActive ? 'Active Stream' : 'Ready'}</span>
            </div>

            {/* Backend Status Badge */}
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                backendOnline
                  ? 'bg-blue-950/70 border-blue-500/40 text-blue-300'
                  : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>FastAPI AI: {backendOnline ? 'Online' : 'Offline'}</span>
            </div>
          </div>
        </div>

        {/* Real-time SQLite Dashboard Summary Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5 sm:gap-4">
          {/* Total Students */}
          <div className="p-4 rounded-2xl glass-card border border-blue-500/20 bg-slate-950/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Total Students</span>
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-white font-mono">{statistics?.total_students ?? 0}</span>
              <span className="text-[10px] text-slate-400">Enrolled</span>
            </div>
          </div>

          {/* 1st Year Students */}
          <div className="p-4 rounded-2xl glass-card border border-cyan-500/20 bg-slate-950/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>1st Year</span>
              <GraduationCap className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-cyan-300 font-mono">
                {statistics?.first_year_students ?? 0}
              </span>
              <span className="text-[10px] text-slate-400">Students</span>
            </div>
          </div>

          {/* 2nd Year Students */}
          <div className="p-4 rounded-2xl glass-card border border-amber-500/20 bg-slate-950/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>2nd Year</span>
              <GraduationCap className="w-4 h-4 text-amber-300" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-300 font-mono">
                {statistics?.second_year_students ?? 0}
              </span>
              <span className="text-[10px] text-slate-400">Students</span>
            </div>
          </div>

          {/* 3rd Year Students */}
          <div className="p-4 rounded-2xl glass-card border border-indigo-500/20 bg-slate-950/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>3rd Year</span>
              <GraduationCap className="w-4 h-4 text-indigo-300" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-indigo-300 font-mono">
                {statistics?.third_year_students ?? 0}
              </span>
              <span className="text-[10px] text-slate-400">Students</span>
            </div>
          </div>

          {/* Present Today */}
          <div className="p-4 rounded-2xl glass-card border border-emerald-500/30 bg-emerald-950/20 flex flex-col justify-between">
            <div className="flex items-center justify-between text-emerald-300 text-xs font-medium">
              <span>Present Today</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-400 font-mono">
                {statistics?.present_today ?? 0}
              </span>
              <span className="text-[10px] text-emerald-300/80">
                ({statistics?.attendance_rate_percent ?? 0}%)
              </span>
            </div>
          </div>

          {/* Absent Today */}
          <div className="p-4 rounded-2xl glass-card border border-rose-500/30 bg-rose-950/20 flex flex-col justify-between">
            <div className="flex items-center justify-between text-rose-300 text-xs font-medium">
              <span>Absent Today</span>
              <UserX className="w-4 h-4 text-rose-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-rose-400 font-mono">{statistics?.absent_today ?? 0}</span>
              <span className="text-[10px] text-rose-300/80">Pending</span>
            </div>
          </div>

          {/* Late Today */}
          <div className="p-4 rounded-2xl glass-card border border-amber-500/30 bg-amber-950/20 flex flex-col justify-between">
            <div className="flex items-center justify-between text-amber-300 text-xs font-medium">
              <span>Late Today</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-400 font-mono">{statistics?.late_today ?? 0}</span>
              <span className="text-[10px] text-amber-300/80">Logged</span>
            </div>
          </div>
        </div>

        {/* Department-wise & Year Breakdown Strip */}
        {statistics && statistics.department_counts.length > 0 && (
          <div className="p-4 rounded-2xl glass-card border border-blue-500/20 bg-slate-950/40 flex flex-wrap items-center gap-3 text-xs">
            <span className="text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              <span>Department Counts:</span>
            </span>
            {statistics.department_counts.map((d) => (
              <span
                key={d.department}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 font-mono flex items-center gap-1.5"
              >
                <span>{d.department}:</span>
                <strong className="text-cyan-300">{d.count}</strong>
              </span>
            ))}
          </div>
        )}

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'attendance'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Live Attendance Camera</span>
          </button>

          <button
            onClick={() => setActiveTab('records')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'records'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Attendance Records ({statistics?.present_today ?? 0} Today)</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'students'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Student Management ({statistics?.total_students ?? 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('email')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'email'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <MailCheck className="w-4 h-4" />
            <span>Email Notifications ({emailSummary?.successful_deliveries ?? 0} Sent)</span>
          </button>
        </div>

        {/* Tab 1: Live Attendance View */}
        {activeTab === 'attendance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Cols: Video Camera Feed & Live AI HUD */}
            <div className="lg:col-span-7 space-y-4">
              <div className="relative aspect-[4/3] rounded-3xl bg-black border-2 border-blue-500/40 overflow-hidden shadow-2xl flex items-center justify-center">
                {/* Real HTML5 Video Element */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {/* Real-time Bounding Box Overlay Canvas */}
                <canvas
                  ref={overlayCanvasRef}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                />

                {/* Standby / Off Placeholder */}
                {!cameraActive && (
                  <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <div className="p-4 rounded-3xl bg-blue-950/80 border border-blue-500/30 text-cyan-400 animate-pulse">
                      <Camera className="w-12 h-12" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Live Camera Standby</h3>
                      <p className="text-xs text-slate-400 max-w-sm mt-1">
                        Click <strong>"START SYSTEM"</strong> below to activate camera stream and start automatic face recognition attendance.
                      </p>
                    </div>
                  </div>
                )}

                {/* Top Status Bar Over Live Video */}
                {cameraActive && (
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-slate-700 text-xs font-mono">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-white font-semibold">LIVE RECOGNITION ACTIVE</span>
                    </div>

                    <div className="px-3.5 py-1.5 rounded-2xl bg-blue-950/85 backdrop-blur-md border border-blue-500/40 text-cyan-300 text-xs font-mono">
                      YuNet + SFace
                    </div>
                  </div>
                )}

                {/* Bottom Status Bar Over Live Video */}
                {cameraActive && (
                  <div className="absolute bottom-4 left-4 right-4 px-4 py-2.5 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-slate-700 text-center text-xs text-cyan-300 font-mono">
                    {recognitionStatus}
                  </div>
                )}
              </div>

              {/* Camera Error Message */}
              {cameraPermissionError && (
                <div className="p-4 rounded-2xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <span>{cameraPermissionError}</span>
                </div>
              )}

              {/* System Controls Bar (START / STOP / ENROLL) */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {!systemRunning ? (
                  <button
                    onClick={startSystem}
                    disabled={!backendOnline}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl shadow-emerald-600/30 transition-all active:scale-98"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>START SYSTEM</span>
                  </button>
                ) : (
                  <button
                    onClick={stopSystem}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-xl shadow-red-600/30 transition-all active:scale-98"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>END SYSTEM</span>
                  </button>
                )}

                <button
                  onClick={() => setIsRegisterOpen(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-xl transition-all active:scale-98"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Enroll New Student</span>
                </button>
              </div>

              {/* Last Marked Attendance Notice Card */}
              <AnimatePresence>
                {lastMarkedNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`p-5 rounded-2xl border-2 shadow-xl ${
                      lastMarkedNotice.duplicate
                        ? 'bg-amber-950/70 border-amber-500/50 text-amber-200'
                        : 'bg-emerald-950/80 border-emerald-500/60 text-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-xl ${
                            lastMarkedNotice.duplicate ? 'bg-amber-900' : 'bg-emerald-900'
                          }`}
                        >
                          <CheckCircle2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">
                            {lastMarkedNotice.duplicate ? 'Attendance Already Logged' : '✓ Attendance Marked in SQLite!'}
                          </h4>
                          <p className="text-xs text-slate-300">
                            {lastMarkedNotice.name} • Roll: {lastMarkedNotice.roll}
                          </p>
                          {lastMarkedNotice.department && (
                            <p className="text-[11px] text-amber-300 font-mono">
                              {lastMarkedNotice.department} • {lastMarkedNotice.year}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right text-xs font-mono">
                        <div className="text-white font-bold">{lastMarkedNotice.time}</div>
                        <div className="text-cyan-300">Match: {lastMarkedNotice.confidence}%</div>
                      </div>
                    </div>

                    {/* Email Status Pill */}
                    {(lastMarkedNotice.email_status ||
                      lastMarkedNotice.student_email_status ||
                      lastMarkedNotice.parent_email_status) && (
                      <div className="mt-3 pt-2.5 border-t border-emerald-500/30 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-cyan-300 font-mono">
                            <MailCheck className="w-3.5 h-3.5" />
                            <span>Notification Status:</span>
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-950 text-cyan-300 font-mono text-[11px] border border-blue-800">
                            {lastMarkedNotice.email_status}
                          </span>
                        </div>
                        {(lastMarkedNotice.student_email_status || lastMarkedNotice.parent_email_status) && (
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                            {lastMarkedNotice.student_email_status && (
                              <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-200">
                                Student Email: {lastMarkedNotice.student_email_status}
                              </span>
                            )}
                            {lastMarkedNotice.parent_email_status && (
                              <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-200">
                                Parent Email: {lastMarkedNotice.parent_email_status}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right 5 Cols: Real-Time Dynamic Workflow Tracker & Details */}
            <div className="lg:col-span-5 space-y-6">
              {/* Dynamic Workflow Execution Tracker */}
              <div className="p-6 rounded-3xl glass-card border border-blue-500/20 bg-slate-950/70 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-white font-bold text-sm">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>Real-time Execution Workflow</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800">
                    Live
                  </span>
                </div>

                <div className="space-y-2.5">
                  {workflowSteps.map((step) => {
                    const isDone = step.status === 'completed';
                    const isActive = step.status === 'active';
                    const isFail = step.status === 'failed';

                    return (
                      <div
                        key={step.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition-all text-xs ${
                          isActive
                            ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-md scale-101'
                            : isDone
                            ? 'bg-emerald-950/40 border-emerald-500/40 text-slate-200'
                            : isFail
                            ? 'bg-red-950/40 border-red-500/40 text-red-300'
                            : 'bg-slate-900/40 border-slate-800 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                              isActive
                                ? 'bg-cyan-500 text-black animate-pulse'
                                : isDone
                                ? 'bg-emerald-500 text-white'
                                : isFail
                                ? 'bg-red-500 text-white'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {isDone ? '✓' : step.id}
                          </span>
                          <span className={isActive || isDone ? 'text-white font-medium' : ''}>
                            {step.name}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono uppercase font-bold">
                          {isActive ? 'RUNNING' : isDone ? 'DONE' : isFail ? 'FAILED' : 'WAITING'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Department + Year Attendance Matrix */}
              {statistics && statistics.department_year_attendance.length > 0 && (
                <div className="p-5 rounded-3xl glass-card border border-blue-500/20 bg-slate-950/70 space-y-3">
                  <div className="flex items-center gap-2 text-white font-bold text-xs">
                    <PieChart className="w-4 h-4 text-cyan-400" />
                    <span>Department &amp; Year Attendance Matrix</span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {statistics.department_year_attendance.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs flex items-center justify-between font-mono"
                      >
                        <div>
                          <span className="text-white font-bold block">{m.department}</span>
                          <span className="text-amber-300 text-[11px]">{m.year}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-400 font-bold block">
                            {m.present_today} / {m.total_students} Present
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            Rate: {m.attendance_rate}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Attendance Records History */}
        {activeTab === 'records' && <AttendanceRecordsView />}

        {/* Tab 3: Student Management */}
        {activeTab === 'students' && (
          <StudentManagementView
            onOpenRegister={() => setIsRegisterOpen(true)}
            onOpenReRegister={handleOpenReRegister}
            refreshTrigger={refreshKey}
          />
        )}

        {/* Tab 4: Email System Diagnostics & Test */}
        {activeTab === 'email' && <EmailSystemView />}
      </div>

      {/* Registration & Re-registration Modal */}
      <RegisterStudentModal
        isOpen={isRegisterOpen}
        onClose={handleCloseRegisterModal}
        reRegisterStudent={reRegisterStudent}
        onStudentRegistered={() => {
          setRefreshKey((k) => k + 1);
          loadSystemStats();
        }}
      />
    </section>
  );
};
