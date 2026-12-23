'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Search, Activity, Clock } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  const fetchLogs = () => {
    setLoading(true);
    api.get('/admin/audit-logs', { page, limit: 25 })
      .then((res) => {
        setLogs(res?.data || []);
        setPagination(res?.pagination || null);
      })
      .catch((err) => console.error('Fetch audit logs error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Security & Compliance Trail</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          System Audit Logs
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Permanent audit records of verification decisions, access role changes, configuration updates, and session workflows.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading audit records...</div>
      ) : logs.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-zinc-500">
          No audit records found.
        </div>
      ) : (
        <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10 text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#090B09] text-slate-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Timestamp</th>
                  <th className="px-6 py-3.5">Action</th>
                  <th className="px-6 py-3.5">Performed By</th>
                  <th className="px-6 py-3.5">Target Entity</th>
                  <th className="px-6 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10 font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-100 dark:hover:bg-white/5">
                    <td className="px-6 py-3.5 text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-white">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-white/10">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700 dark:text-zinc-300 font-sans">
                      <div className="font-semibold">{log.performedBy?.fullName || 'System Automated'}</div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500">{log.performedBy?.email}</div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 dark:text-zinc-400">
                      {log.targetEntity} {log.entityId ? `(#${log.entityId.slice(-6)})` : ''}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 dark:text-zinc-400 font-sans max-w-xs truncate">
                      {log.details ? JSON.stringify(log.details) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.pages}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
