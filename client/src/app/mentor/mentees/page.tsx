'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, CheckCircle, MessageSquare, Calendar, Target, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { Mentorship } from '@/types';
import { formatDate } from '@/lib/utils';

export default function MentorMenteesPage() {
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    api.get('/mentorships?status=ACTIVE')
      .then((res) => {
        setMentorships(res?.data || []);
      })
      .catch((err) => console.error('Fetch mentees error:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <Users className="w-3.5 h-3.5" />
          <span>Active Mentorship Relationships</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Active Student Mentees
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Review your enrolled mentees, current goals, and engagement activity.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading mentees...</div>
      ) : mentorships.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
          <Users className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-900 text-base">No active mentees yet</h3>
          <p className="text-slate-500 text-xs">Accept incoming student requests from your dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mentorships.map((m) => (
            <div
              key={m._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                    Mentorship Active
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    Since {formatDate(m.startDate)}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-xl">
                    {m.studentUserId?.fullName || 'Student'}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    {m.studentProfileId?.degree} • {m.studentProfileId?.academicYear}
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <div className="flex justify-between text-slate-500">
                    <span>Engagement Health:</span>
                    <strong className="text-emerald-700">{m.engagementHealth}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Last Interaction:</span>
                    <span>{formatDate(m.lastActivityAt)}</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    Student Target Roles & Skills
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {m.studentProfileId?.targetJobRoles?.map((r: string) => (
                      <span key={r} className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-medium border border-blue-100">
                        {r}
                      </span>
                    ))}
                    {m.studentProfileId?.skills?.slice(0, 3).map((s: string) => (
                      <span key={s} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2 text-xs">
                <Link
                  href="/mentor/sessions"
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Sessions</span>
                </Link>
                <Link
                  href="/mentor/messages"
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 shadow"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Message Mentee</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
