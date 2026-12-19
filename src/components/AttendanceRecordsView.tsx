import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  Search,
  Calendar,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Clock,
  Building2,
  MailCheck,
  Filter,
} from 'lucide-react';
import {
  api,
  AttendanceRecord,
  OFFICIAL_DEPARTMENTS_LIST,
  VALID_YEARS_LIST,
} from '../services/api';

export const AttendanceRecordsView: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState<string>('');
  const [yearFilter, setYearFilter] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getAttendanceHistory({
        department: departmentFilter || undefined,
        year: yearFilter || undefined,
        date: dateFilter || undefined,
        status: statusFilter || undefined,
        search: searchTerm || undefined,
      });
      setRecords(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load attendance records from SQLite.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [departmentFilter, yearFilter, dateFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRecords();
  };

  const handleExportCSV = () => {
    if (records.length === 0) return;
    const headers = [
      'Log ID',
      'Student Name',
      'Roll Number',
      'Department',
      'Year',
      'Date',
      'Time',
      'Status',
      'Email Status',
    ];
    const rows = records.map((r) => [
      r.id,
      `"${r.student_name}"`,
      `"${r.roll_number}"`,
      `"${r.department}"`,
      `"${r.year}"`,
      r.date,
      r.time,
      r.status,
      `"${r.email_status || 'Delivered'}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sahyadri_attendance_report_${dateFilter || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadDbBackup = () => {
    window.open(api.getBackupUrl(), '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Filter and Controls Bar */}
      <div className="p-5 rounded-2xl glass-card border border-blue-500/20 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by student name or roll number..."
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

          {/* Date Picker */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            Filter
          </button>
        </form>

        {/* Action buttons row */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
          <span className="text-slate-400 font-mono">
            Showing <strong className="text-cyan-300">{records.length}</strong> attendance entries in SQLite
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchRecords}
              disabled={isLoading}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Refresh database records"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>

            <button
              onClick={handleExportCSV}
              disabled={records.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white transition-colors shadow-md"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleDownloadDbBackup}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-700 hover:bg-indigo-600 text-white transition-colors shadow-md"
              title="Download local attendance.db backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Backup SQLite</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table of Records */}
      <div className="rounded-2xl border border-blue-900/40 overflow-hidden bg-slate-950/60">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>SQLite `attendance` Table ({records.length} Records)</span>
          </div>
          <div className="text-slate-400">
            Source: <span className="text-cyan-300 font-bold">attendance.db</span>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-cyan-400 font-mono sticky top-0 border-b border-slate-800 z-10">
              <tr>
                <th className="p-3.5">Log ID</th>
                <th className="p-3.5">Student Name</th>
                <th className="p-3.5">Roll Number</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Year</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Time</th>
                <th className="p-3.5">Attendance Status</th>
                <th className="p-3.5">Email Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400" />
                    <span>Loading verified records from SQLite database...</span>
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-500">
                    No attendance records found matching current query or filters.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3.5 font-mono text-slate-500">#{r.id}</td>
                    <td className="p-3.5 text-white font-semibold">{r.student_name}</td>
                    <td className="p-3.5 font-mono text-cyan-300 font-bold">{r.roll_number}</td>
                    <td className="p-3.5 text-slate-300">{r.department}</td>
                    <td className="p-3.5">
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/60">
                        {r.year || '1st Year'}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono">{r.date}</td>
                    <td className="p-3.5 font-mono flex items-center gap-1 text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{r.time}</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        r.status === 'Present'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : r.status === 'Late'
                          ? 'bg-amber-950 text-amber-300 border-amber-800'
                          : 'bg-red-950 text-red-300 border-red-800'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{r.status}</span>
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-blue-950 text-cyan-300 border border-blue-800">
                        <MailCheck className="w-3 h-3 text-cyan-400" />
                        <span className="truncate max-w-[160px]" title={r.email_status}>
                          {r.email_status || 'Delivered'}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
