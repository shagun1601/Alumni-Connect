'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Play, CheckCircle, AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { Mentorship } from '@/types';
import { formatDate } from '@/lib/utils';

export default function OfficerEngagementPage() {
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [loading, setLoading] = useState(true);
  const [auditing, setAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<any | null>(null);

  const fetchMentorships = () => {
    setLoading(true);
    api.get('/mentorships?status=ACTIVE')
      .then((res) => {
        setMentorships(res?.data || []);
      })
      .catch((err) => console.error('Fetch mentorships error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMentorships();
  }, []);

  const handleRunAudit = async () => {
    setAuditing(true);
    setAuditResult(null);
    try {
      const res = await api.post('/admin/jobs/engagement-audit');
      setAuditResult(res?.data);
      fetchMentorships();
    } catch (err: any) {
      alert(err?.message || 'Audit failed');
    } finally {
      setAuditing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
            <Activity className="w-3.5 h-3.5" />
            <span>Relationship Vitality Monitoring</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Mentorship Engagement Health
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
            Automated monitoring identifies inactive relationships without interaction for over 14 or 28 days.
          </p>
        </div>

        <button
          onClick={handleRunAudit}
          disabled={auditing}
          className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-lg text-xs font-semibold shadow disabled:opacity-40 transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${auditing ? 'animate-spin' : ''}`} />
          <span>{auditing ? 'Auditing Cohorts...' : 'Run Scheduled Engagement Audit'}</span>
        </button>
      </div>

      {auditResult && (
        <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs font-medium">
          Audit Completed: Found {auditResult.healthy} healthy, {auditResult.needsAttention} needing attention, and {auditResult.inactive} inactive cohorts.
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Evaluating relationship health...</div>
      ) : mentorships.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-zinc-500">
          No active mentorship relationships found.
        </div>
      ) : (
        <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10 text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#090B09] text-slate-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Student Mentee</th>
                  <th className="px-6 py-3.5">Alumnus Mentor</th>
                  <th className="px-6 py-3.5">Engagement Status</th>
                  <th className="px-6 py-3.5">Last Interaction</th>
                  <th className="px-6 py-3.5">Health Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                {mentorships.map((m) => {
                  const health = m.engagementHealth;
                  return (
                    <tr key={m._id} className="hover:bg-slate-100 dark:hover:bg-white/5">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">{m.studentUserId?.fullName || 'Student'}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">{m.studentProfileId?.degree}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">{m.mentorUserId?.fullName || 'Mentor'}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">{m.mentorProfileId?.currentRole} at {m.mentorProfileId?.currentCompany}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            health === 'HEALTHY'
                              ? 'bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25'
                              : health === 'NEEDS_ATTENTION'
                              ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25'
                              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                          }`}
                        >
                          {health}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-zinc-400 font-medium">
                        {formatDate(m.lastActivityAt || m.startDate)}
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-zinc-400 max-w-xs truncate">
                        {m.healthNotes || 'Regular sessions and milestones on track.'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
