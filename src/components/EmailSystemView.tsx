import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Server,
  AlertTriangle,
  MailCheck,
  SendHorizontal,
  Users,
  RotateCw,
} from 'lucide-react';
import {
  api,
  EmailConfig,
  EmailLogItem,
  EmailSummary,
  TestEmailResult,
} from '../services/api';

export const EmailSystemView: React.FC = () => {
  const [config, setConfig] = useState<EmailConfig | null>(null);
  const [summary, setSummary] = useState<EmailSummary | null>(null);
  const [testEmailInput, setTestEmailInput] = useState<string>('');
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<TestEmailResult | null>(null);
  const [logs, setLogs] = useState<EmailLogItem[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState<boolean>(false);
  const [retryingLogId, setRetryingLogId] = useState<number | null>(null);
  const [retryNotice, setRetryNotice] = useState<{ success: boolean; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchEmailData = async () => {
    setIsLoadingLogs(true);
    setError(null);
    try {
      const [cfg, logData, summaryData] = await Promise.all([
        api.getEmailConfig().catch(() => null),
        api.getEmailLogs(50).catch(() => []),
        api.getEmailSummary(25).catch(() => null),
      ]);
      if (cfg) setConfig(cfg);
      setLogs(logData);
      if (summaryData) setSummary(summaryData);
    } catch (err: any) {
      setError(err.message || 'Failed to load email system data.');
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleRetryLog = async (logId: number) => {
    setRetryingLogId(logId);
    setRetryNotice(null);
    setError(null);
    try {
      const res = await api.retryEmailLog(logId);
      setRetryNotice({
        success: res.success,
        message: res.message,
      });
      await fetchEmailData();
    } catch (err: any) {
      setRetryNotice({
        success: false,
        message: err.message || 'Failed to retry email notification.',
      });
    } finally {
      setRetryingLogId(null);
    }
  };

  useEffect(() => {
    fetchEmailData();
  }, []);

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmailInput.trim() || !testEmailInput.includes('@')) {
      setError('Please provide a valid Gmail/Email address.');
      return;
    }

    setIsSendingTest(true);
    setError(null);
    setTestResult(null);

    try {
      const res = await api.testEmail(testEmailInput.trim());
      setTestResult(res);
      await fetchEmailData();
    } catch (err: any) {
      setTestResult({
        success: false,
        message: 'Test email request failed.',
        error: err.message || 'Network error connecting to backend API.',
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const renderStatusBadge = (status: 'SENT' | 'FAILED' | 'NOT_SENT') => (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
        status === 'SENT'
          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
          : status === 'FAILED'
          ? 'bg-red-950 text-red-300 border-red-800'
          : 'bg-amber-950 text-amber-300 border-amber-800'
      }`}
    >
      {status === 'SENT' ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
      <span>{status}</span>
    </span>
  );

  const isOAuth2Active = config
    ? (config.active_provider || '').toLowerCase().includes('oauth2')
    : false;
  const displaySenderEmail = isOAuth2Active
    ? config?.gmail_sender_email || config?.smtp_user
    : config?.smtp_user || config?.gmail_sender_email;

  return (
    <div className="space-y-6">
      {/* Email Notification Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl glass-card border border-blue-500/20 bg-slate-950/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Emails Sent</span>
            <Mail className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white font-mono">
              {summary?.total_emails ?? logs.length}
            </span>
            <span className="text-[10px] text-slate-400">Logged Attempts</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-emerald-500/30 bg-emerald-950/20 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-300 text-xs font-medium">
            <span>Successful Deliveries</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {summary?.successful_deliveries ?? logs.filter((l) => l.status === 'SENT').length}
            </span>
            <span className="text-[10px] text-emerald-300/80">Delivered</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-rose-500/30 bg-rose-950/20 flex flex-col justify-between">
          <div className="flex items-center justify-between text-rose-300 text-xs font-medium">
            <span>Failed Deliveries</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-400 font-mono">
              {summary?.failed_deliveries ?? logs.filter((l) => l.status === 'FAILED').length}
            </span>
            <span className="text-[10px] text-rose-300/80">Retryable</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-amber-500/30 bg-amber-950/20 flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-300 text-xs font-medium">
            <span>Missing / Skipped</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-400 font-mono">
              {summary?.not_sent_count ?? logs.filter((l) => l.status === 'NOT_SENT').length}
            </span>
            <span className="text-[10px] text-amber-300/80">No Email</span>
          </div>
        </div>
      </div>

      {/* Retry Feedback Banner */}
      {retryNotice && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            retryNotice.success
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/70 border-red-500/40 text-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {retryNotice.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            )}
            <span className="font-mono">{retryNotice.message}</span>
          </div>
          <button
            onClick={() => setRetryNotice(null)}
            className="text-[11px] px-2 py-0.5 rounded bg-slate-900/60 hover:bg-slate-900 text-slate-300"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Configuration & Live Test Email Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 6 Cols: Email Provider Diagnostics & Configuration */}
        <div className="lg:col-span-6 p-6 rounded-3xl glass-card border border-blue-500/20 bg-slate-950/70 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5 text-white font-bold text-sm">
              <Server className="w-4 h-4 text-cyan-400" />
              <span>Email Provider ({config?.active_provider || 'Gmail SMTP • STARTTLS'})</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                (config?.email_configured ?? config?.smtp_configured)
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                  : 'bg-amber-950 text-amber-300 border-amber-500/50'
              }`}
            >
              {(config?.email_configured ?? config?.smtp_configured) ? 'PROVIDER READY' : 'CREDENTIALS REQUIRED'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">TRANSPORT &amp; PROVIDER</span>
              <span className="text-cyan-300 font-bold block truncate" title={config?.active_provider || 'Gmail SMTP (STARTTLS)'}>
                {config?.active_provider || 'Gmail SMTP (STARTTLS)'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">SENDER EMAIL</span>
              <span
                className={`font-bold truncate block ${
                  displaySenderEmail ? 'text-emerald-400' : 'text-amber-400'
                }`}
                title={displaySenderEmail || 'Not Configured in backend/.env'}
              >
                {displaySenderEmail || 'Not Configured in backend/.env'}
              </span>
            </div>

            {isOAuth2Active ? (
              <>
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">OAUTH2 CLIENT &amp; SECRET</span>
                  <span
                    className={
                      config?.google_client_id_configured && config?.google_client_secret_configured
                        ? 'text-emerald-400 font-bold'
                        : 'text-amber-400'
                    }
                  >
                    {config?.google_client_id_configured && config?.google_client_secret_configured
                      ? 'Configured in backend/.env'
                      : 'Not Configured in backend/.env'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">OAUTH2 REFRESH TOKEN</span>
                  <span className={config?.google_refresh_token_configured ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                    {config?.google_refresh_token_configured
                      ? 'Authorized in backend/.env'
                      : 'Authorization Required'}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">SMTP SERVER</span>
                  <span className="text-emerald-400 font-bold block truncate">
                    {config?.smtp_host || 'smtp.gmail.com'}:{config?.smtp_port || 587} (STARTTLS)
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">SMTP APP PASSWORD</span>
                  <span className={config?.smtp_pass_configured ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                    {config?.smtp_pass_configured
                      ? 'Configured in backend/.env'
                      : 'Not Configured in backend/.env'}
                  </span>
                </div>
              </>
            )}
          </div>

          {isOAuth2Active ? (
            <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-800/40 text-[11px] text-slate-300 leading-relaxed">
              <span className="text-cyan-400 font-bold block mb-0.5">Gmail OAuth2 Setup Guidelines:</span>
              Configure <code className="text-amber-300">GOOGLE_CLIENT_ID</code>,{' '}
              <code className="text-amber-300">GOOGLE_CLIENT_SECRET</code>, and{' '}
              <code className="text-amber-300">GOOGLE_REFRESH_TOKEN</code> in{' '}
              <code className="text-amber-300">backend/.env</code> (via{' '}
              <code className="text-cyan-300">backend/authorize_gmail_oauth.py</code>). All secrets and tokens stay strictly on the backend.
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-800/40 text-[11px] text-slate-300 leading-relaxed">
              <span className="text-cyan-400 font-bold block mb-0.5">Gmail SMTP Setup Guidelines:</span>
              Configure <code className="text-amber-300">SMTP_HOST</code>,{' '}
              <code className="text-amber-300">SMTP_PORT</code>,{' '}
              <code className="text-amber-300">SMTP_USER</code>, and{' '}
              <code className="text-amber-300">SMTP_PASS</code> (Gmail App Password) in{' '}
              <code className="text-amber-300">backend/.env</code>. All credentials stay strictly on the backend.
            </div>
          )}
        </div>

        {/* Right 6 Cols: Test Email Form */}
        <div className="lg:col-span-6 p-6 rounded-3xl glass-card border border-cyan-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/60 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 text-white font-bold text-sm pb-3 border-b border-slate-800">
            <SendHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Test Email Dispatcher</span>
          </div>

          <p className="text-xs text-slate-300">
            Verify provider connectivity by sending a test message directly to your inbox.
          </p>

          <form onSubmit={handleSendTestEmail} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Test Gmail / Recipient Email Address <span className="text-cyan-400">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={testEmailInput}
                  onChange={(e) => setTestEmailInput(e.target.value)}
                  placeholder="your.test.email@gmail.com"
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:border-cyan-400 shadow-inner"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSendingTest}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white shadow-lg transition-all active:scale-98"
            >
              {isSendingTest ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending test email via {config?.active_provider || 'Gmail SMTP'}...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Test Email</span>
                </>
              )}
            </button>
          </form>

          {/* Test Email Result Feedback */}
          <AnimatePresence>
            {testResult && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                  testResult.success
                    ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                    : 'bg-red-950/80 border-red-500/50 text-red-200'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {testResult.success ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>✓ Test email sent successfully</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-red-400" />
                      <span>✗ Email failed:</span>
                    </>
                  )}
                </div>

                <p className="font-mono text-[11px] leading-relaxed">
                  {testResult.error || testResult.message}
                </p>

                {testResult.email_id && (
                  <div className="text-[10px] text-slate-400 font-mono">
                    Message ID: {testResult.email_id}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Student & Parent Delivery Status per Attendance Record */}
      <div className="rounded-2xl border border-blue-900/40 overflow-hidden bg-slate-950/60 shadow-2xl">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Student &amp; Parent Email Status (Recent Attendance)</span>
          </div>
          <span className="text-[11px] text-slate-400">
            {summary?.attendance_notifications.length ?? 0} Attendance Events
          </span>
        </div>

        <div className="overflow-x-auto max-h-[380px]">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-cyan-400 font-mono sticky top-0 border-b border-slate-800 z-10">
              <tr>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Date &amp; Time</th>
                <th className="p-3.5">Student Email Status</th>
                <th className="p-3.5">Parent Email Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {!summary || summary.attendance_notifications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No attendance notification records yet.
                  </td>
                </tr>
              ) : (
                summary.attendance_notifications.map((item) => (
                  <tr key={item.attendance_id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3.5">
                      <div className="font-semibold text-white">{item.student_name}</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        ID: {item.roll_number} • Attendance #{item.attendance_id}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono">
                      <div className="text-slate-200">{item.date}</div>
                      <div className="text-[11px] text-slate-400">
                        {item.time} ({item.attendance_status})
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {renderStatusBadge(item.student_email_status)}
                        {item.student_log_id && item.student_email_status !== 'SENT' && (
                          <button
                            onClick={() => handleRetryLog(item.student_log_id!)}
                            disabled={retryingLogId === item.student_log_id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-blue-600/80 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors"
                          >
                            <RotateCw
                              className={`w-3 h-3 ${retryingLogId === item.student_log_id ? 'animate-spin' : ''}`}
                            />
                            <span>Retry</span>
                          </button>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-1">
                        {item.student_email || 'No student email'}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {renderStatusBadge(item.parent_email_status)}
                        {item.parent_log_id && item.parent_email_status !== 'SENT' && (
                          <button
                            onClick={() => handleRetryLog(item.parent_log_id!)}
                            disabled={retryingLogId === item.parent_log_id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-blue-600/80 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors"
                          >
                            <RotateCw
                              className={`w-3 h-3 ${retryingLogId === item.parent_log_id ? 'animate-spin' : ''}`}
                            />
                            <span>Retry</span>
                          </button>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-1">
                        {item.parent_email || 'No parent email'}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SQLite `email_logs` Table (Recent Notification History) */}
      <div className="rounded-2xl border border-blue-900/40 overflow-hidden bg-slate-950/60 shadow-2xl">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2 text-white font-semibold">
            <MailCheck className="w-4 h-4 text-cyan-400" />
            <span>Recent Notification History (`email_logs`: {logs.length} Logged)</span>
          </div>
          <button
            onClick={fetchEmailData}
            disabled={isLoadingLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin text-cyan-400' : ''}`} />
            <span>Refresh Logs</span>
          </button>
        </div>

        <div className="overflow-x-auto max-h-[460px]">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-cyan-400 font-mono sticky top-0 border-b border-slate-800 z-10">
              <tr>
                <th className="p-3.5">Log ID</th>
                <th className="p-3.5">Attendance ID</th>
                <th className="p-3.5">Recipient Email</th>
                <th className="p-3.5">Recipient Type</th>
                <th className="p-3.5">Dispatch Status</th>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Provider Response / Error Details</th>
                <th className="p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoadingLogs ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400" />
                    <span>Loading audit records from SQLite email_logs table...</span>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No email logs recorded yet. Send a test email or mark attendance to see delivery logs.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3.5 font-mono text-slate-500">#{log.id}</td>
                    <td className="p-3.5 font-mono text-cyan-300">
                      {log.attendance_id ? `#${log.attendance_id}` : '— (Test)'}
                    </td>
                    <td className="p-3.5 font-mono text-white font-semibold">{log.recipient_email}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-slate-300">
                        {log.email_type}
                      </span>
                    </td>
                    <td className="p-3.5">{renderStatusBadge(log.status)}</td>
                    <td className="p-3.5 font-mono text-slate-400">{log.sent_at || '—'}</td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-400 max-w-xs truncate" title={log.error_message || 'Delivered successfully via Gmail'}>
                      {log.error_message || (log.status === 'SENT' ? '✓ Delivered successfully via Gmail' : 'Pending')}
                    </td>
                    <td className="p-3.5">
                      {log.status !== 'SENT' ? (
                        <button
                          onClick={() => handleRetryLog(log.id)}
                          disabled={retryingLogId === log.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-600/80 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors"
                        >
                          <RotateCw className={`w-3 h-3 ${retryingLogId === log.id ? 'animate-spin' : ''}`} />
                          <span>Retry</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">—</span>
                      )}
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
