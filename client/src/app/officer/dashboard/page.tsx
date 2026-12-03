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
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-sm border border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Institutional Governance Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Alumni Relations & Programme Oversight
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Monitor alumni identity verification, mentor capacity health, engagement indicators, and university career metrics.
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={handleRunEngagementAudit}
            disabled={auditLoading}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs sm:text-sm font-semibold shadow disabled:opacity-50 transition-colors flex items-center gap-1.5"
          >
            <Activity className="w-4 h-4" />
            <span>{auditLoading ? 'Auditing...' : 'Run Engagement Audit'}</span>
          </button>
          <Link
            href="/officer/analytics"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs sm:text-sm font-medium transition-colors"
          >
            View Full Analytics
          </Link>
        </div>
      </div>

      {auditMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{auditMsg}</span>
        </div>
      )}

      {/* Real Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Verified Mentors
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">
            {analytics?.overview.verifiedMentors || 0}
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            {analytics?.capacity.totalSlots || 0} total mentoring capacity
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Pending Verifications
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">
            {pendingVerifications.length}
          </span>
          <Link href="/officer/verification" className="text-[11px] text-emerald-600 font-semibold block mt-1 hover:underline">
            Review verification queue →
          </Link>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Active Mentorships
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">
            {analytics?.overview.activeMentorships || 0}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
            Acceptance rate: {analytics?.rates.acceptanceRate || 0}%
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Student Satisfaction
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold text-emerald-600">
              {analytics?.satisfaction.studentRating || 5.0}
            </span>
            <span className="text-xs text-slate-400">/ 5.0</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Based on post-session feedback
          </span>
        </div>
      </div>

      {/* Verification Queue Preview */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Pending Alumni Verification Queue ({pendingVerifications.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Confirm degrees and roll numbers before alumni are promoted to active mentors.
            </p>
          </div>
          <Link
            href="/officer/verification"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>Open Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingVerifications.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs text-slate-400">
            No alumni verification requests currently pending review.
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
            {pendingVerifications.slice(0, 3).map((item) => (
              <div key={item._id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{item.fullName}</h3>
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[11px] font-semibold">
                      Pending
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {item.currentRole} at <strong className="text-slate-900">{item.currentCompany}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Roll ID: <strong className="text-slate-700">{item.institutionalId}</strong> • {item.degree} ('{item.graduationYear})
                  </p>
                </div>

                <Link
                  href="/officer/verification"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-colors"
                >
                  Review Record
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Engagement Health Overview */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Mentorship Relationship Health Indicators</span>
            </h2>
            <p className="text-xs text-slate-500">
              Computed automatically based on inactivity thresholds and session frequency.
            </p>
          </div>
          <Link
            href="/officer/engagement"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Engagement Details →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl">
            <span className="text-xs font-bold text-emerald-800 uppercase block">Healthy Mentorships</span>
            <span className="text-2xl font-extrabold text-emerald-900 mt-1 block">
              {analytics?.engagementHealth?.HEALTHY || 0}
            </span>
            <span className="text-[11px] text-emerald-700 block mt-1">
              Active sessions & regular communication
            </span>
          </div>

          <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl">
            <span className="text-xs font-bold text-amber-800 uppercase block">Needs Attention</span>
            <span className="text-2xl font-extrabold text-amber-900 mt-1 block">
              {analytics?.engagementHealth?.NEEDS_ATTENTION || 0}
            </span>
            <span className="text-[11px] text-amber-700 block mt-1">
              No activity in past 14 days
            </span>
          </div>

          <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-xl">
            <span className="text-xs font-bold text-rose-800 uppercase block">Inactive Cohorts</span>
            <span className="text-2xl font-extrabold text-rose-900 mt-1 block">
              {analytics?.engagementHealth?.INACTIVE || 0}
            </span>
            <span className="text-[11px] text-rose-700 block mt-1">
              No activity for 28+ days
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
