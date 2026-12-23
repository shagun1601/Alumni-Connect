'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  BarChart3,
  Activity,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { ProgrammeAnalytics } from '@/types';

export default function OfficerDashboardPage() {
  const [analytics, setAnalytics] = useState<ProgrammeAnalytics | null>(null);
  const [pendingVerifications, setPendingVerifications] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [auditLoading, setAuditLoading] = useState<boolean>(false);
  const [auditMsg, setAuditMsg] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, verificationsRes] = await Promise.all([
        api.get('/analytics/programme').catch(() => null),
        api.get('/verification-requests?status=PENDING').catch(() => null),
      ]);

      if (analyticsRes?.data) setAnalytics(analyticsRes.data);
      if (verificationsRes?.data) setPendingVerifications(verificationsRes.data);
    } catch (err) {
      console.error('Fetch officer dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRunEngagementAudit = async () => {
    setAuditLoading(true);
    setAuditMsg(null);
    try {
      const res = await api.post('/admin/jobs/engagement-audit');
      setAuditMsg(`Audit complete: ${res?.data?.healthy || 0} healthy, ${res?.data?.needsAttention || 0} attention, ${res?.data?.inactive || 0} inactive.`);
      fetchDashboardData();
    } catch (err: any) {
      alert(err?.message || 'Failed to trigger audit job.');
    } finally {
      setAuditLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Officer Header */}
      <div className="bg-gradient-to-br from-slate-900 dark:from-[#1A1F1A] via-slate-800 dark:via-[#111411] to-slate-900 dark:to-[#0B0D0B] rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-700 dark:border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Institutional Governance Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Alumni Relations &amp; Programme Oversight
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-xs sm:text-sm mt-1">
            Monitor alumni identity verification, mentor capacity health, engagement indicators, and university career metrics.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleRunEngagementAudit}
            disabled={auditLoading}
            className="px-4 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-xs sm:text-sm font-semibold shadow-sm dark:shadow-lime-glow disabled:opacity-50 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Activity className="w-4 h-4" />
            <span>{auditLoading ? 'Auditing...' : 'Run Engagement Audit'}</span>
          </button>
          <Link
            href="/officer/analytics"
            className="px-4 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-white/10 rounded-xl text-xs sm:text-sm font-medium transition-colors"
          >
            View Full Analytics
          </Link>
        </div>
      </div>

      {auditMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-2xl text-emerald-600 dark:text-[#C2F542] text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{auditMsg}</span>
        </div>
      )}

      {/* Real Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Verified Mentors
          </span>
          <span className="text-3xl font-bold text-emerald-600 dark:text-[#C2F542] mt-1.5 block">
            {analytics?.overview.verifiedMentors || 0}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-500 block mt-1">
            {analytics?.capacity.totalSlots || 0} total mentoring capacity
          </span>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Pending Verifications
          </span>
          <span className="text-3xl font-bold text-slate-900 dark:text-white mt-1.5 block">
            {pendingVerifications.length}
          </span>
          <Link href="/officer/verification" className="text-[11px] text-emerald-600 dark:text-[#C2F542] font-semibold block mt-1 hover:underline">
            Review verification queue &rarr;
          </Link>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Active Mentorships
          </span>
          <span className="text-3xl font-bold text-slate-900 dark:text-white mt-1.5 block">
            {analytics?.overview.activeMentorships || 0}
          </span>
          <span className="text-[11px] text-emerald-600 dark:text-[#C2F542] font-medium block mt-1">
            Acceptance rate: {analytics?.rates.acceptanceRate || 0}%
          </span>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Student Satisfaction
          </span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-3xl font-bold text-emerald-600 dark:text-[#C2F542]">
              {analytics?.satisfaction.studentRating || 5.0}
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-500">/ 5.0</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-zinc-500 block mt-1">
            Based on post-session feedback
          </span>
        </div>
      </div>

      {/* Verification Queue Preview */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#C2F542]" />
              <span>Pending Alumni Verification Queue ({pendingVerifications.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Confirm degrees and roll numbers before alumni are promoted to active mentors.
            </p>
          </div>
          <Link
            href="/officer/verification"
            className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] hover:text-emerald-700 dark:hover:text-[#D9FF70] flex items-center gap-1"
          >
            <span>Open Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingVerifications.length === 0 ? (
          <div className="bg-white dark:bg-[#111411]/95 rounded-2xl p-8 border border-slate-200 dark:border-white/10 text-center text-xs text-slate-500 dark:text-zinc-500">
            No alumni verification requests currently pending review.
          </div>
        ) : (
          <div className="bg-white dark:bg-[#111411]/95 rounded-2xl border border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10 overflow-hidden shadow-lg">
            {pendingVerifications.slice(0, 3).map((item) => (
              <div key={item._id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">{item.fullName}</h3>
                    <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25 rounded-full text-[11px] font-semibold">
                      Pending
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    {item.currentRole} at <strong className="text-slate-800 dark:text-zinc-200">{item.currentCompany}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-1">
                    Roll ID: <strong className="text-slate-700 dark:text-zinc-300">{item.institutionalId}</strong> &bull; {item.degree} (&apos;{item.graduationYear})
                  </p>
                </div>

                <Link
                  href="/officer/verification"
                  className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-xs font-semibold shadow-sm dark:shadow-lime-glow transition-all"
                >
                  Review Record
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Engagement Health Overview */}
      <div className="bg-white dark:bg-[#111411]/95 p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600 dark:text-[#C2F542]" />
              <span>Mentorship Relationship Health Indicators</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Computed automatically based on inactivity thresholds and session frequency.
            </p>
          </div>
          <Link
            href="/officer/engagement"
            className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] hover:text-emerald-700 dark:hover:text-[#D9FF70]"
          >
            Engagement Details &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-2xl">
            <span className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] uppercase block">Healthy Mentorships</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">
              {analytics?.engagementHealth?.HEALTHY || 0}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block mt-1">
              Active sessions &amp; regular communication
            </span>
          </div>

          <div className="p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 rounded-2xl">
            <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 uppercase block">Needs Attention</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">
              {analytics?.engagementHealth?.NEEDS_ATTENTION || 0}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block mt-1">
              No activity in past 14 days
            </span>
          </div>

          <div className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 rounded-2xl">
            <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 uppercase block">Inactive Cohorts</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">
              {analytics?.engagementHealth?.INACTIVE || 0}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block mt-1">
              No activity for 28+ days
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
