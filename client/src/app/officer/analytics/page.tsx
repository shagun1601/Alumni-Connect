'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  CheckCircle,
  TrendingUp,
  Users,
  Award,
  Activity,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { api } from '@/lib/api';
import { ProgrammeAnalytics } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export default function OfficerAnalyticsPage() {
  const [analytics, setAnalytics] = useState<ProgrammeAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    api.get('/analytics/programme')
      .then((res) => {
        setAnalytics(res?.data || null);
      })
      .catch((err) => console.error('Fetch analytics error:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/analytics/export`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'alumni-mentorship-analytics.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error('Export CSV error:', err);
    }
  };

  // Prepare chart data
  const requestChartData = analytics ? [
    { name: 'Accepted', count: analytics.totals.acceptedRequests, fill: '#10b981' },
    { name: 'Declined', count: analytics.totals.declinedRequests, fill: '#94a3b8' },
    { name: 'Expired', count: analytics.totals.expiredRequests, fill: '#ef4444' },
    { name: 'Pending', count: analytics.overview.pendingRequests, fill: '#f59e0b' },
  ] : [];

  const healthChartData = analytics ? [
    { name: 'Healthy', value: analytics.engagementHealth?.HEALTHY || 0 },
    { name: 'Needs Attention', value: analytics.engagementHealth?.NEEDS_ATTENTION || 0 },
    { name: 'Inactive', value: analytics.engagementHealth?.INACTIVE || 0 },
  ] : [];

  const capacityChartData = analytics ? [
    { name: 'Slots', Used: analytics.capacity.usedSlots, Available: analytics.capacity.availableSlots },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with Export Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Programme Outcomes & Intelligence</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Institutional Mentorship Analytics
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Data aggregated live from MongoDB. Formula: Acceptance Rate = Accepted / (Accepted + Declined + Expired).
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Aggregating programme metrics...</div>
      ) : !analytics ? (
        <div className="p-8 text-center text-xs text-slate-400">Failed to load analytics data.</div>
      ) : (
        <>
          {/* Key Metric Rates Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Request Acceptance Rate
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-emerald-600">
                  {analytics.rates.acceptanceRate}%
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                {analytics.totals.acceptedRequests} of {analytics.totals.totalRequests} resolved requests
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Capacity Utilization
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-blue-600">
                  {analytics.rates.capacityUtilization}%
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                {analytics.capacity.usedSlots} / {analytics.capacity.totalSlots} slots assigned
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Session Completion Rate
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-purple-600">
                  {analytics.rates.sessionCompletionRate}%
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                {analytics.totals.completedSessions} of {analytics.totals.totalSessions} sessions held
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Average Satisfaction
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-amber-500">
                  {analytics.satisfaction.studentRating}
                </span>
                <span className="text-xs text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                Mentor rating: {analytics.satisfaction.mentorRating} / 5.0
              </span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Request Breakdown Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-bold text-slate-900 text-base">Mentorship Request Resolution Distribution</h2>
                <p className="text-xs text-slate-400">Volume of student requests across lifecycle states</p>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={requestChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Engagement Health Pie Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-bold text-slate-900 text-base">Mentorship Engagement Health Distribution</h2>
                <p className="text-xs text-slate-400">Cohorts categorized by 14-day & 28-day activity thresholds</p>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={healthChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                    >
                      {healthChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Demographic & Cohort Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
              Programme Cohort Summary
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-500 block mb-0.5">Total Registered Students</span>
                <span className="text-xl font-bold text-slate-800">{analytics.overview.totalStudents}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-500 block mb-0.5">Total Alumni in Platform</span>
                <span className="text-xl font-bold text-slate-800">{analytics.overview.totalAlumni}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-500 block mb-0.5">Total Active Mentorships</span>
                <span className="text-xl font-bold text-slate-800">{analytics.overview.activeMentorships}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-500 block mb-0.5">Goal Completion Rate</span>
                <span className="text-xl font-bold text-emerald-600">{analytics.rates.goalCompletionRate}%</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
