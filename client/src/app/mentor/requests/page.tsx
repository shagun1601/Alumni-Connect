'use client';

import React, { useEffect, useState } from 'react';
import { Inbox, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { MentorshipRequest } from '@/types';
import { formatDate } from '@/lib/utils';

export default function MentorRequestsPage() {
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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

  const handleAccept = async (id: string) => {
    setActionLoading(id);
    try {
      await api.patch(`/requests/${id}/accept`);
      fetchRequests();
    } catch (err: any) {
      alert(err?.message || 'Failed to accept request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (id: string) => {
    const reason = prompt('Optional reason for declining (e.g. Current workload constraints):') || undefined;
    setActionLoading(id);
    try {
      await api.patch(`/requests/${id}/decline`, { reason });
      fetchRequests();
    } catch (err: any) {
      alert(err?.message || 'Failed to decline request');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <Inbox className="w-3.5 h-3.5" />
          <span>Mentorship Request Queue</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Incoming Mentorship Requests
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Accept or decline requests from university students. Capacity is enforced with atomic database concurrency.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading request queue...</div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
          <h3 className="font-bold text-slate-900 text-base">No pending requests!</h3>
          <p className="text-slate-500 text-xs">You have no requests currently awaiting your decision.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const isPending = req.status === 'PENDING';
            return (
              <div
                key={req._id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isPending
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : req.status === 'ACCEPTED'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {req.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      Received {formatDate(req.createdAt)}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">
                    {req.studentUserId?.fullName || 'Student'}
                  </h3>
                  <div className="text-xs text-slate-500">
                    {req.studentProfileId?.degree} • {req.studentProfileId?.academicYear}
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 text-xs text-slate-700 leading-relaxed">
                    <strong className="block text-slate-900 font-semibold mb-1">Student Objective:</strong>
                    {req.objective}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {req.targetTopics?.map((topic) => (
                      <span key={topic} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-100">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {isPending && (
                  <div className="flex md:flex-col justify-end items-end gap-2 shrink-0">
                    <button
                      onClick={() => handleAccept(req._id)}
                      disabled={actionLoading === req._id}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow disabled:opacity-40 transition-colors"
                    >
                      {actionLoading === req._id ? 'Accepting...' : 'Accept Mentee'}
                    </button>
                    <button
                      onClick={() => handleDecline(req._id)}
                      disabled={actionLoading === req._id}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
