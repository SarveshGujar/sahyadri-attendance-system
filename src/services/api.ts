// API Client for communicating with the FastAPI SQLite Backend

const API_BASE_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'http://127.0.0.1:8000');

export interface DatabaseStatus {
  status: 'connected' | 'error' | 'disconnected';
  database_type: string;
  file_path: string;
  exists: boolean;
  size_kb: number;
  total_students: number;
  total_attendance_records: number;
  message: string;
}

export interface SystemHealth {
  backend: string;
  database: DatabaseStatus;
  face_engine: {
    initialized: boolean;
    detector: string;
    recognizer: string;
    models_loaded: boolean;
    error: string | null;
  };
  total_registered_faces: number;
  email_system?: {
    provider: string;
    transport_mode?: string;
    active_provider?: string;
    email_configured?: boolean;
    oauth2_configured?: boolean;
    gmail_sender_email?: string;
    google_client_id_configured?: boolean;
    google_client_secret_configured?: boolean;
    google_refresh_token_configured?: boolean;
    smtp_configured: boolean;
    smtp_host: string;
    smtp_port: number;
    smtp_user: string;
    smtp_user_configured: boolean;
    smtp_pass_configured: boolean;
  };
}

export interface StudentRecord {
  id: number;
  roll_number: string;
  name: string;
  department: string;
  year: string;
  student_email: string;
  parent_email: string;
  face_data_path?: string;
  has_face?: boolean;
  created_at?: string;
}

export interface AttendanceRecord {
  id: number;
  student_id?: number | null;
  student_name: string;
  roll_number: string;
  department: string;
  year: string;
  date: string;
  time: string;
  status: string;
  email_status: string;
  created_at?: string;
}

export interface DetectedFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectedFaceMatch {
  box: DetectedFaceBox;
  recognized: boolean;
  student_id?: number;
  student_name?: string;
  roll_number?: string;
  department?: string;
  year?: string;
  student_email?: string;
  parent_email?: string;
  confidence: number;
  distance: number;
}

export interface RecognitionResult {
  faces_detected: number;
  matches: DetectedFaceMatch[];
  processed_time_ms: number;
  message: string;
}

export interface FrameVerificationResult {
  detected: boolean;
  face_count: number;
  image_width: number;
  image_height: number;
  box?: DetectedFaceBox;
  score?: number;
  face_crop_preview?: string;
  message: string;
}

export interface DepartmentCount {
  department: string;
  count: number;
}

export interface YearCount {
  year: string;
  count: number;
}

export interface DepartmentYearAttendanceCount {
  department: string;
  year: string;
  total_students: number;
  present_today: number;
  absent_today: number;
  attendance_rate: number;
}

export interface DashboardStatistics {
  date: string;
  total_students: number;
  first_year_students: number;
  second_year_students: number;
  third_year_students: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  attendance_rate_percent: number;
  department_counts: DepartmentCount[];
  year_counts: YearCount[];
  department_year_attendance: DepartmentYearAttendanceCount[];
  recent_records: AttendanceRecord[];
}

export interface TodayAttendanceStats {
  date: string;
  total_students: number;
  present_today: number;
  absent_today: number;
  late_today?: number;
  attendance_rate_percent: number;
  records: AttendanceRecord[];
}

export interface EmailLogItem {
  id: number;
  attendance_id?: number | null;
  recipient_email: string;
  email_type: string;
  status: 'SENT' | 'FAILED' | 'NOT_SENT';
  sent_at?: string;
  error_message?: string | null;
}

export interface EmailConfig {
  transport_mode?: string;
  active_provider?: string;
  email_configured?: boolean;
  oauth2_configured?: boolean;
  gmail_sender_email?: string;
  google_client_id_configured?: boolean;
  google_client_secret_configured?: boolean;
  google_refresh_token_configured?: boolean;
  smtp_configured: boolean;
  smtp_host: string;
  smtp_port: number;
  smtp_user: string;
  smtp_user_configured: boolean;
  smtp_pass_configured: boolean;
}

export interface TestEmailResult {
  success: boolean;
  message: string;
  error?: string | null;
  provider_status?: string | null;
  email_id?: string | null;
}

export interface EmailRetryResult {
  success: boolean;
  already_sent: boolean;
  message: string;
  status: 'SENT' | 'FAILED' | 'NOT_SENT';
  error?: string | null;
}

export interface AttendanceNotificationSummary {
  attendance_id: number;
  student_id?: number | null;
  student_name: string;
  roll_number: string;
  date: string;
  time: string;
  attendance_status: string;
  overall_email_status: string;
  student_email?: string | null;
  student_email_status: 'SENT' | 'FAILED' | 'NOT_SENT';
  student_log_id?: number | null;
  student_sent_at?: string | null;
  student_error?: string | null;
  parent_email?: string | null;
  parent_email_status: 'SENT' | 'FAILED' | 'NOT_SENT';
  parent_log_id?: number | null;
  parent_sent_at?: string | null;
  parent_error?: string | null;
}

export interface EmailSummary {
  total_emails: number;
  successful_deliveries: number;
  failed_deliveries: number;
  not_sent_count: number;
  attendance_notifications: AttendanceNotificationSummary[];
}

export const OFFICIAL_DEPARTMENTS_LIST = [
  'Computer Engineering',
  'Data Science & Artificial Intelligence',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Electronics & Telecommunication Engineering',
];

export const VALID_YEARS_LIST = ['1st Year', '2nd Year', '3rd Year'] as const;

export const api = {
  // Check system & database status
  getHealth: async (): Promise<SystemHealth> => {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    if (!res.ok) throw new Error(`Health check failed (${res.status})`);
    return await res.json();
  },

  getDatabaseStatus: async (): Promise<DatabaseStatus> => {
    const res = await fetch(`${API_BASE_URL}/api/database-status`);
    if (!res.ok) throw new Error(`Database status check failed (${res.status})`);
    return await res.json();
  },

  getDepartments: async (): Promise<{ departments: string[]; years: string[] }> => {
    const res = await fetch(`${API_BASE_URL}/api/departments`);
    if (!res.ok) return { departments: OFFICIAL_DEPARTMENTS_LIST, years: ['1st Year', '2nd Year', '3rd Year'] };
    return await res.json();
  },

  // Verify single registration frame
  verifyFrame: async (imageBase64: string): Promise<FrameVerificationResult> => {
    const res = await fetch(`${API_BASE_URL}/api/verify-frame`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageBase64 }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Verification failed' }));
      throw new Error(err.detail || `Verification failed (${res.status})`);
    }
    return await res.json();
  },

  // Student operations
  getStudents: async (filters?: { department?: string; year?: string; search?: string }): Promise<StudentRecord[]> => {
    const params = new URLSearchParams();
    if (filters?.department) params.append('department', filters.department);
    if (filters?.year) params.append('year', filters.year);
    if (filters?.search) params.append('search', filters.search);

    const url = `${API_BASE_URL}/api/students${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch students (${res.status})`);
    return await res.json();
  },

  getStudent: async (studentId: number): Promise<StudentRecord> => {
    const res = await fetch(`${API_BASE_URL}/api/students/${studentId}`);
    if (!res.ok) throw new Error(`Failed to fetch student profile (${res.status})`);
    return await res.json();
  },

  registerStudent: async (data: {
    name: string;
    roll_number: string;
    department: string;
    year: string;
    student_email: string;
    parent_email: string;
    face_images: string[];
  }): Promise<StudentRecord> => {
    const res = await fetch(`${API_BASE_URL}/api/students/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(err.detail || `Registration failed (${res.status})`);
    }
    return await res.json();
  },

  updateStudent: async (
    studentId: number,
    data: {
      name: string;
      roll_number: string;
      department: string;
      year: string;
      student_email: string;
      parent_email: string;
    }
  ): Promise<StudentRecord> => {
    const res = await fetch(`${API_BASE_URL}/api/students/${studentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Update failed' }));
      throw new Error(err.detail || `Update failed (${res.status})`);
    }
    return await res.json();
  },

  updateStudentFace: async (
    studentId: number,
    face_images: string[]
  ): Promise<{ success: boolean; message: string; student: StudentRecord }> => {
    const res = await fetch(`${API_BASE_URL}/api/students/${studentId}/face`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ face_images }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Face update failed' }));
      throw new Error(err.detail || `Face update failed (${res.status})`);
    }
    return await res.json();
  },

  deleteStudent: async (studentId: number): Promise<{ success: boolean; message: string }> => {
    const res = await fetch(`${API_BASE_URL}/api/students/${studentId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Deletion failed' }));
      throw new Error(err.detail || `Deletion failed (${res.status})`);
    }
    return await res.json();
  },

  // Live face recognition on a frame
  recognizeFrame: async (imageBase64: string): Promise<RecognitionResult> => {
    const res = await fetch(`${API_BASE_URL}/api/recognize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageBase64 }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Recognition failed' }));
      throw new Error(err.detail || `Recognition failed (${res.status})`);
    }
    return await res.json();
  },

  // Mark attendance in SQLite with automatic email notification
  markAttendance: async (
    studentId: number,
    date?: string,
    time?: string,
    status?: string
  ): Promise<{
    success: boolean;
    duplicate: boolean;
    message: string;
    record: AttendanceRecord;
    email_status: string;
    email_details?: any;
  }> => {
    const res = await fetch(`${API_BASE_URL}/api/attendance/mark`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: studentId, date, time, status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to mark attendance' }));
      throw new Error(err.detail || `Failed to mark attendance (${res.status})`);
    }
    return await res.json();
  },

  // Attendance queries
  getAttendanceHistory: async (filters?: {
    department?: string;
    year?: string;
    date?: string;
    status?: string;
    search?: string;
  }): Promise<AttendanceRecord[]> => {
    const params = new URLSearchParams();
    if (filters?.department) params.append('department', filters.department);
    if (filters?.year) params.append('year', filters.year);
    if (filters?.date) params.append('date', filters.date);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const url = `${API_BASE_URL}/api/attendance${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch attendance (${res.status})`);
    return await res.json();
  },

  getTodayAttendance: async (): Promise<TodayAttendanceStats> => {
    const res = await fetch(`${API_BASE_URL}/api/attendance/today`);
    if (!res.ok) throw new Error(`Failed to fetch today attendance (${res.status})`);
    return await res.json();
  },

  getStatistics: async (): Promise<DashboardStatistics> => {
    const res = await fetch(`${API_BASE_URL}/api/statistics`);
    if (!res.ok) throw new Error(`Failed to fetch dashboard statistics (${res.status})`);
    return await res.json();
  },

  // Email API methods
  getEmailConfig: async (): Promise<EmailConfig> => {
    const res = await fetch(`${API_BASE_URL}/api/email/config`);
    if (!res.ok) throw new Error(`Failed to fetch email configuration (${res.status})`);
    return await res.json();
  },

  testEmail: async (recipientEmail: string): Promise<TestEmailResult> => {
    const res = await fetch(`${API_BASE_URL}/api/email/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_email: recipientEmail }),
    });
    return await res.json();
  },

  getEmailLogs: async (limit = 50): Promise<EmailLogItem[]> => {
    const res = await fetch(`${API_BASE_URL}/api/email/logs?limit=${limit}`);
    if (!res.ok) throw new Error(`Failed to fetch email logs (${res.status})`);
    return await res.json();
  },

  getEmailSummary: async (limit = 25): Promise<EmailSummary> => {
    const res = await fetch(`${API_BASE_URL}/api/email/summary?limit=${limit}`);
    if (!res.ok) throw new Error(`Failed to fetch email summary (${res.status})`);
    return await res.json();
  },

  retryEmailLog: async (logId: number): Promise<EmailRetryResult> => {
    const res = await fetch(`${API_BASE_URL}/api/email/retry/${logId}`, {
      method: 'POST',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Retry failed' }));
      throw new Error(err.detail || `Retry failed (${res.status})`);
    }
    return await res.json();
  },

  // Database Backup download URL
  getBackupUrl: (): string => {
    return `${API_BASE_URL}/api/backup`;
  },
};
