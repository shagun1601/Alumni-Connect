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
      <div className="bg-gradient-to-br from-slate-900 dark:from-[#1A1F1A] via-slate-800 dark:via-[#111411] to-slate-900 dark:to-[#0B0D0B] rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-700 dark:border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Alumni Mentor Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome, {user?.fullName || 'Mentor'}!
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-xs sm:text-sm mt-1">
            {mentorProfile?.currentRole} at {mentorProfile?.currentCompany} &bull; {mentorProfile?.industry}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleTogglePause}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
              isPaused
                ? 'bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black border-emerald-600 dark:border-[#C2F542] shadow-sm dark:shadow-lime-glow'
                : 'bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Resume Mentoring' : 'Pause Requests'}</span>
          </button>
          <Link
            href="/mentor/capacity"
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-medium transition-colors"
          >
            Capacity Settings
          </Link>
        </div>
      </div>

      {/* Capacity & Queue Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Capacity Allocation
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-3xl font-bold text-emerald-600 dark:text-[#C2F542]">
              {mentorProfile?.currentMenteesCount || 0}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-500">
              / {mentorProfile?.maxConcurrentMentees || 3} max
            </span>
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-[#C2F542] font-medium block mt-1">
            {mentorProfile?.availableCapacity || 0} slots available
          </span>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Pending Requests
          </span>
          <span className="text-3xl font-bold text-slate-900 dark:text-white mt-1.5 block">
            {requests.length}
          </span>
          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium block mt-1">
            Awaiting your response
          </span>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Active Mentees
          </span>
          <span className="text-3xl font-bold text-slate-900 dark:text-white mt-1.5 block">
            {mentorships.length}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium block mt-1">
            In-progress cohorts
          </span>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Mentoring Status
          </span>
          <span className="text-base font-bold text-emerald-600 dark:text-[#C2F542] mt-2 block">
            {mentorProfile?.mentoringStatus}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-500 block mt-1">
            {isPaused ? 'Hidden from search' : 'Visible in directory'}
          </span>
        </div>
      </div>

      {/* Incoming Mentorship Requests */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Inbox className="w-5 h-5 text-emerald-600 dark:text-[#C2F542]" />
              <span>Incoming Mentorship Requests ({requests.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Review student objectives before accepting. Capacity is checked atomically.
            </p>
          </div>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white dark:bg-[#111411]/95 rounded-2xl p-8 border border-slate-200 dark:border-white/10 text-center space-y-2">
            <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-[#C2F542] mx-auto" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Your queue is clear!</h3>
            <p className="text-slate-500 dark:text-zinc-400 text-xs">No pending student requests awaiting your review.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div
                key={req._id}
                className="bg-white dark:bg-[#111411]/95 rounded-2xl border border-slate-200 dark:border-white/10 p-6 flex flex-col md:flex-row justify-between gap-6 hover:border-slate-300 dark:hover:border-white/20 transition-colors"
              >
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25 rounded-full text-xs font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Pending Response
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-500">
                      Auto-expires in 7 days
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                    {req.studentUserId?.fullName || 'University Student'}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    {req.studentProfileId?.degree} &bull; {req.studentProfileId?.academicYear}
                  </div>

                  <div className="bg-slate-50 dark:bg-[#090B09] p-3.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-zinc-300">
                    <strong className="block text-slate-900 dark:text-white font-semibold mb-1">Student Objective:</strong>
                    <p className="leading-relaxed">{req.objective}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {req.targetTopics?.map((topic) => (
                      <span key={topic} className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-[11px] font-medium border border-emerald-200 dark:border-[#C2F542]/25">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex md:flex-col justify-end items-end gap-2 shrink-0">
                  <button
                    onClick={() => handleAcceptRequest(req._id)}
                    disabled={actionLoading === req._id || (mentorProfile?.availableCapacity || 0) <= 0}
                    className="px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-xs font-semibold shadow-sm dark:shadow-lime-glow disabled:opacity-40 transition-all cursor-pointer"
                  >
                    {actionLoading === req._id ? 'Processing...' : 'Accept Mentee'}
                  </button>
                  <button
                    onClick={() => handleDeclineRequest(req._id)}
                    disabled={actionLoading === req._id}
                    className="px-4 py-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 rounded-xl text-xs font-medium transition-colors cursor-pointer"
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
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-600 dark:text-[#C2F542]" />
          <span>Active Mentees ({mentorships.length})</span>
        </h2>

        {mentorships.length === 0 ? (
          <div className="bg-white dark:bg-[#111411]/95 rounded-2xl p-8 border border-slate-200 dark:border-white/10 text-center text-xs text-slate-500 dark:text-zinc-500">
            No active mentees currently. Accept incoming requests to establish mentoring relationships.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {mentorships.map((m) => (
              <div key={m._id} className="bg-white dark:bg-[#111411]/95 rounded-2xl p-6 border border-slate-200 dark:border-white/10 flex flex-col justify-between hover:border-slate-300 dark:hover:border-white/20 transition-colors">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-[#C2F542]/25">
                      Active Mentee
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      Engagement: <strong className="text-slate-900 dark:text-white">{m.engagementHealth}</strong>
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                    {m.studentUserId?.fullName || 'Student'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    {m.studentProfileId?.degree} &bull; {m.studentProfileId?.academicYear}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {m.studentProfileId?.skills?.slice(0, 4).map((s: string) => (
                      <span key={s} className="px-2.5 py-0.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 rounded-md text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10 flex gap-2 text-xs">
                  <Link
                    href="/mentor/sessions"
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 font-medium transition-colors"
                  >
                    Sessions
                  </Link>
                  <Link
                    href="/mentor/messages"
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 hover:bg-emerald-100 dark:hover:bg-[#C2F542]/20 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] font-semibold transition-colors"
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
