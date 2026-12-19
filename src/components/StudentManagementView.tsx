import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  UserPlus,
  Trash2,
  Edit,
  Eye,
  Camera,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Hash,
  User,
  Building2,
  Calendar,
  Mail,
  X,
  Check,
  Filter,
} from 'lucide-react';
import {
  api,
  StudentRecord,
  OFFICIAL_DEPARTMENTS_LIST,
  VALID_YEARS_LIST,
} from '../services/api';

interface StudentManagementViewProps {
  onOpenRegister: () => void;
  onOpenReRegister: (student: StudentRecord) => void;
  refreshTrigger: number;
}

export const StudentManagementView: React.FC<StudentManagementViewProps> = ({
  onOpenRegister,
  onOpenReRegister,
  refreshTrigger,
}) => {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal states
  const [viewTarget, setViewTarget] = useState<StudentRecord | null>(null);
  const [editTarget, setEditTarget] = useState<StudentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editFormError, setEditFormError] = useState<string | null>(null);

  // Edit form fields
  const [editName, setEditName] = useState('');
  const [editRoll, setEditRoll] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editYear, setEditYear] = useState<'1st Year' | '2nd Year' | '3rd Year'>('1st Year');
  const [editStudentEmail, setEditStudentEmail] = useState('');
  const [editParentEmail, setEditParentEmail] = useState('');

  const fetchStudents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getStudents({
        department: departmentFilter || undefined,
        year: yearFilter || undefined,
        search: searchTerm || undefined,
      });
      setStudents(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load students from SQLite.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [departmentFilter, yearFilter, refreshTrigger]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStudents();
  };

  // Open Edit Modal
  const handleOpenEdit = (student: StudentRecord) => {
    setEditTarget(student);
    setEditName(student.name);
    setEditRoll(student.roll_number);
    setEditDept(student.department || 'Computer Engineering');
    setEditYear((student.year as any) || '1st Year');
    setEditStudentEmail(student.student_email || '');
    setEditParentEmail(student.parent_email || '');
    setEditFormError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    if (!editName.trim() || !editRoll.trim() || !editDept.trim() || !editStudentEmail.trim() || !editParentEmail.trim()) {
      setEditFormError('All academic and contact fields are required.');
      return;
    }

    setIsUpdating(true);
    setEditFormError(null);
    try {
      const updated = await api.updateStudent(editTarget.id, {
        name: editName.trim(),
        roll_number: editRoll.trim(),
        department: editDept.trim(),
        year: editYear,
        student_email: editStudentEmail.trim(),
        parent_email: editParentEmail.trim(),
      });
      setFeedback(`✓ Profile updated for ${updated.name} (${updated.roll_number})`);
      setEditTarget(null);
      await fetchStudents();
      setTimeout(() => setFeedback(null), 3500);
    } catch (err: any) {
      setEditFormError(err.message || 'Failed to update student profile.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await api.deleteStudent(deleteTarget.id);
      setFeedback(res.message);
      setDeleteTarget(null);
      await fetchStudents();
      setTimeout(() => setFeedback(null), 3500);
    } catch (err: any) {
      setError(err.message || 'Failed to delete student.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar: Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-blue-500/20">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, roll number, or email..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-cyan-400" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="">All Departments</option>
              {OFFICIAL_DEPARTMENTS_LIST.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Year Filter */}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-amber-400" />
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-amber-300 font-bold text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="">All Years</option>
              {VALID_YEARS_LIST.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            Filter
          </button>
        </form>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStudents}
            disabled={isLoading}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh student list"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>

          <button
            onClick={onOpenRegister}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-md transition-all active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Student</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Student List Table */}
      <div className="rounded-2xl border border-blue-900/40 overflow-hidden bg-slate-950/60">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Registered Students in SQLite ({students.length} Found)</span>
          </div>
          <span className="text-slate-400">Database: attendance.db</span>
        </div>

        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-cyan-400 font-mono sticky top-0 border-b border-slate-800 z-10">
              <tr>
                <th className="p-3.5">ID</th>
                <th className="p-3.5">Student Name</th>
                <th className="p-3.5">Roll Number</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Year</th>
                <th className="p-3.5">Student Email</th>
                <th className="p-3.5">Parent Email</th>
                <th className="p-3.5">Registration Date</th>
                <th className="p-3.5">Face Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400" />
                    <span>Loading student records from SQLite...</span>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-500">
                    No registered students found matching current filters. Click "Register New Student" to enroll.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3.5 font-mono text-slate-500">#{st.id}</td>
                    <td className="p-3.5 text-white font-semibold">{st.name}</td>
                    <td className="p-3.5 font-mono text-cyan-300 font-bold">{st.roll_number}</td>
                    <td className="p-3.5 text-slate-300">{st.department}</td>
                    <td className="p-3.5">
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/60">
                        {st.year || '1st Year'}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-slate-400">{st.student_email || '—'}</td>
                    <td className="p-3.5 font-mono text-slate-400">{st.parent_email || '—'}</td>
                    <td className="p-3.5 font-mono text-slate-400">{st.created_at || '—'}</td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Registered</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewTarget(st)}
                          className="p-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900 text-blue-300 border border-blue-800 transition-colors"
                          title="View student profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(st)}
                          className="p-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 transition-colors"
                          title="Edit academic details (No face recapture required)"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onOpenReRegister(st)}
                          className="p-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 transition-colors"
                          title="Re-register face biometrics"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(st)}
                          className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-400 hover:text-red-200 border border-red-900 transition-colors"
                          title="Delete student record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW STUDENT PROFILE MODAL */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-blue-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-950 border border-blue-500/40 text-cyan-400">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Student Academic Profile</h3>
                  <p className="text-xs text-slate-400">ID #{viewTarget.id} • Sahyadri Polytechnic</p>
                </div>
              </div>
              <button
                onClick={() => setViewTarget(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">FULL NAME</span>
                <span className="text-white font-bold">{viewTarget.name}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">ROLL NUMBER / PRN</span>
                <span className="text-cyan-300 font-bold">{viewTarget.roll_number}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">DEPARTMENT</span>
                <span className="text-slate-200">{viewTarget.department}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">ACADEMIC YEAR</span>
                <span className="text-amber-300 font-bold">{viewTarget.year}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 col-span-2">
                <span className="text-slate-500 block text-[10px]">STUDENT GMAIL</span>
                <span className="text-slate-300">{viewTarget.student_email || 'None registered'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 col-span-2">
                <span className="text-slate-500 block text-[10px]">PARENT GMAIL</span>
                <span className="text-slate-300">{viewTarget.parent_email || 'None registered'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 col-span-2 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 block text-[10px]">BIOMETRIC EMBEDDING</span>
                  <span className="text-emerald-400 font-bold">YuNet + SFace 128-d Vector</span>
                </div>
                <button
                  onClick={() => {
                    const t = viewTarget;
                    setViewTarget(null);
                    onOpenReRegister(t);
                  }}
                  className="px-3 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-cyan-300 text-[11px]"
                >
                  Re-register Face
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setViewTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT STUDENT MODAL */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-950 border border-indigo-500/40 text-indigo-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Edit Student Profile</h3>
                  <p className="text-xs text-slate-400">Update academic and contact information</p>
                </div>
              </div>
              <button
                onClick={() => setEditTarget(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editFormError && (
              <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs">
                {editFormError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Student Full Name *</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Roll Number / Student ID *</label>
                <input
                  type="text"
                  value={editRoll}
                  onChange={(e) => setEditRoll(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 font-mono text-xs focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Department *</label>
                  <select
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400 cursor-pointer"
                  >
                    {OFFICIAL_DEPARTMENTS_LIST.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Academic Year *</label>
                  <select
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-bold text-xs focus:outline-none focus:border-indigo-400 cursor-pointer"
                  >
                    {VALID_YEARS_LIST.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Student Gmail *</label>
                <input
                  type="email"
                  value={editStudentEmail}
                  onChange={(e) => setEditStudentEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Parent Gmail *</label>
                <input
                  type="email"
                  value={editParentEmail}
                  onChange={(e) => setEditParentEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-slate-800">
                <span className="text-[11px] text-slate-400">
                  Face biometric is preserved automatically.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditTarget(null)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                  >
                    {isUpdating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-red-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-500/40">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Delete Student?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete student{' '}
              <strong className="text-white">{deleteTarget.name}</strong> (Roll No:{' '}
              <strong className="text-cyan-400">{deleteTarget.roll_number}</strong> -{' '}
              <span className="text-amber-300">{deleteTarget.department}, {deleteTarget.year}</span>)?
              This will remove the student profile from SQLite and erase all trained facial embeddings. Historical attendance records will remain preserved.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-md transition-colors"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
