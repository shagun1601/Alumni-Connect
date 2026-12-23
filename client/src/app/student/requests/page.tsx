'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, CheckCircle, XCircle, AlertCircle, Ban, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { MentorshipRequest } from '@/types';
import { formatDate } from '@/lib/utils';

export default function StudentRequestsPage() {
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchRequests = () => {
    setLoading(true);
    api.get('/requests')
      .then((res) => {
        setRequests(res?.data || []);
      })
      .catch((err) => console.error('Fetch requests error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this pending mentorship request?')) return;
    setCancellingId(id);
    try {
      await api.patch(`/requests/${id}/cancel`);
      fetchRequests();
    } catch (err: any) {
      alert(err?.message || 'Failed to cancel request');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
            <Clock className="w-3.5 h-3.5" /> Pending Mentor Review
          </span>
        );
      case 'ACCEPTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25">
            <CheckCircle className="w-3.5 h-3.5" /> Request Accepted
          </span>
        );
      case 'DECLINED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/10">
            <XCircle className="w-3.5 h-3.5" /> Declined
          </span>
        );
      case 'EXPIRED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
            <AlertCircle className="w-3.5 h-3.5" /> Expired (No Response)
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-white/10">
            <Ban className="w-3.5 h-3.5" /> Cancelled by You
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <Clock className="w-3.5 h-3.5" />
          <span>Mentorship Request Lifecycle</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Your Mentorship Requests
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1 max-w-2xl">
          Track outgoing requests, response windows, and mentor decisions. Unanswered requests expire automatically after 7 days to keep queues responsive.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading your requests...</div>
      ) : requests.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-500 mx-auto flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No mentorship requests submitted</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
            Browse verified mentors or check your smart match recommendations to request mentorship.
          </p>
          <Link
            href="/student/matches"
            className="inline-flex items-center gap-1 px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black rounded-lg text-xs font-semibold hover:bg-emerald-500 dark:hover:bg-[#D5FF68]"
          >
            <span>Explore Matches</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const mentor = req.mentorProfileId;
            return (
              <div
                key={req._id}
                className="bg-white dark:bg-[#111411] rounded-xl border border-slate-200 dark:border-white/10 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    {getStatusBadge(req.status)}
                    <span className="text-xs text-slate-500 dark:text-zinc-500">
                      Submitted on {formatDate(req.createdAt)}
                    </span>
                    {req.status === 'PENDING' && (
                      <span className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                        Expires: {formatDate(req.expiresAt)}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                      {mentor?.fullName || 'Verified Mentor'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                      {mentor?.currentRole} at {mentor?.currentCompany} • {mentor?.industry}
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-[#090B09] p-3.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-zinc-300">
                    <strong className="block text-slate-900 dark:text-white font-semibold mb-1">Your Objective:</strong>
                    <p className="leading-relaxed">{req.objective}</p>
                  </div>

                  {req.declineReason && (
                    <div className="bg-rose-50 dark:bg-rose-500/10 p-3 rounded-lg border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                      <strong className="block font-semibold">Mentor Decline Note:</strong>
                      <span>"{req.declineReason}"</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {req.targetTopics?.map((topic) => (
                      <span key={topic} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 text-[11px] font-medium">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex md:flex-col justify-end items-end gap-2 shrink-0">
                  {req.status === 'PENDING' && (
                    <button
                      onClick={() => handleCancel(req._id)}
                      disabled={cancellingId === req._id}
                      className="px-3.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 rounded-lg transition-colors"
                    >
                      {cancellingId === req._id ? 'Cancelling...' : 'Cancel Request'}
                    </button>
                  )}

                  {req.status === 'ACCEPTED' && (
                    <Link
                      href="/student/sessions"
                      className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold rounded-lg shadow transition-colors flex items-center gap-1.5"
                    >
                      <span>Manage Sessions</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
