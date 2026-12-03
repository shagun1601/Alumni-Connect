'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Users,
  Inbox,
  Calendar,
  Settings,
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  Pause,
  Play,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Mentorship, MentorshipRequest, Mentor } from '@/types';

export default function MentorDashboardPage() {
  const { user } = useAuth();
  const [mentorProfile, setMentorProfile] = useState<Mentor | null>(null);
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [profileRes, requestsRes, mentorshipsRes] = await Promise.all([
        api.get('/alumni/me'),
        api.get('/requests?status=PENDING'),
        api.get('/mentorships?status=ACTIVE'),
      ]);

      setMentorProfile(profileRes?.data || null);
      setRequests(requestsRes?.data || []);
      setMentorships(mentorshipsRes?.data || []);
    } catch (err) {
      console.error('Fetch mentor dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTogglePause = async () => {
    if (!mentorProfile) return;
    const newStatus = mentorProfile.mentoringStatus === 'PAUSED' ? 'AVAILABLE' : 'PAUSED';
    try {
      await api.patch('/alumni/me/capacity', {
        maxConcurrentMentees: mentorProfile.maxConcurrentMentees,
        mentoringStatus: newStatus,
      });
      fetchDashboardData();
    } catch (err: any) {
      alert(err?.message || 'Failed to update mentoring status.');
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      await api.patch(`/requests/${requestId}/accept`);
      fetchDashboardData();
    } catch (err: any) {
      alert(err?.message || 'Failed to accept request.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeclineRequest = async (requestId: string) => {
    const reason = prompt('Optional reason for declining (e.g. Schedule conflicts):') || undefined;
    setActionLoading(requestId);
    try {
      await api.patch(`/requests/${requestId}/decline`, { reason });
      fetchDashboardData();
    } catch (err: any) {
      alert(err?.message || 'Failed to decline request.');
    } finally {
      setActionLoading(null);
    }
  };

  const isPaused = mentorProfile?.mentoringStatus === 'PAUSED';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Mentor Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-sm border border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Alumni Mentor Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.fullName || 'Mentor'}!
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            {mentorProfile?.currentRole} at {mentorProfile?.currentCompany} • {mentorProfile?.industry}
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={handleTogglePause}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition-colors ${
              isPaused
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600'
                : 'bg-amber-900/60 hover:bg-amber-900 text-amber-200 border-amber-700'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Resume Mentoring' : 'Pause Requests'}</span>
          </button>
          <Link
            href="/mentor/capacity"
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs sm:text-sm font-medium transition-colors"
          >
            Capacity Settings
          </Link>
        </div>
      </div>

      {/* Capacity & Queue Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Capacity Allocation
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-slate-900">
              {mentorProfile?.currentMenteesCount || 0}
            </span>
            <span className="text-sm font-medium text-slate-400">
              / {mentorProfile?.maxConcurrentMentees || 3} max
            </span>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
            {mentorProfile?.availableCapacity || 0} slots available
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Pending Requests
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">
            {requests.length}
          </span>
          <span className="text-[11px] text-amber-600 font-semibold block mt-1">
            Awaiting your response
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Active Mentees
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">
            {mentorships.length}
          </span>
          <span className="text-[11px] text-blue-600 font-semibold block mt-1">
            In-progress cohorts
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Mentoring Status
          </span>
          <span className="text-base font-bold text-slate-900 mt-1 block">
            {mentorProfile?.mentoringStatus}
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            {isPaused ? 'Hidden from search' : 'Visible in directory'}
          </span>
        </div>
      </div>

      {/* Incoming Mentorship Requests */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Inbox className="w-5 h-5 text-emerald-600" />
              <span>Incoming Mentorship Requests ({requests.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review student objectives before accepting. Capacity is checked atomically.
            </p>
          </div>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2">
            <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
            <h3 className="font-bold text-slate-900 text-base">Your queue is clear!</h3>
            <p className="text-slate-500 text-xs">No pending student requests awaiting your review.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div
                key={req._id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-xs font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Pending Response
                    </span>
                    <span className="text-xs text-slate-400">
                      Auto-expires in 7 days
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">
                    {req.studentUserId?.fullName || 'University Student'}
                  </h3>
                  <div className="text-xs text-slate-500">
                    {req.studentProfileId?.degree} • {req.studentProfileId?.academicYear}
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 text-xs text-slate-700">
                    <strong className="block text-slate-900 font-semibold mb-1">Student Objective:</strong>
                    <p className="leading-relaxed">{req.objective}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {req.targetTopics?.map((topic) => (
                      <span key={topic} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-100">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex md:flex-col justify-end items-end gap-2 shrink-0">
                  <button
                    onClick={() => handleAcceptRequest(req._id)}
                    disabled={actionLoading === req._id || (mentorProfile?.availableCapacity || 0) <= 0}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow disabled:opacity-40 transition-colors"
                  >
                    {actionLoading === req._id ? 'Processing...' : 'Accept Mentee'}
                  </button>
                  <button
                    onClick={() => handleDeclineRequest(req._id)}
                    disabled={actionLoading === req._id}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Decline Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Mentees */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-600" />
          <span>Active Mentees ({mentorships.length})</span>
        </h2>

        {mentorships.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs text-slate-400">
            No active mentees currently. Accept incoming requests to establish mentoring relationships.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {mentorships.map((m) => (
              <div key={m._id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Active Mentee
                    </span>
                    <span className="text-xs text-slate-500">
                      Engagement: <strong className="text-slate-800">{m.engagementHealth}</strong>
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">
                    {m.studentUserId?.fullName || 'Student'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {m.studentProfileId?.degree} • {m.studentProfileId?.academicYear}
                  </p>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {m.studentProfileId?.skills?.slice(0, 4).map((s: string) => (
                      <span key={s} className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-700 rounded text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2 text-xs">
                  <Link
                    href="/mentor/sessions"
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
                  >
                    Sessions
                  </Link>
                  <Link
                    href="/mentor/messages"
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold"
                  >
                    Send Message
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
