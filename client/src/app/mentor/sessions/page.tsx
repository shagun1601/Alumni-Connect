'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Video, CheckCircle, Plus, FileText, X } from 'lucide-react';
import { api } from '@/lib/api';
import { Session, Mentorship } from '@/types';
import { formatDateTime } from '@/lib/utils';

export default function MentorSessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Complete session modal
  const [completingSession, setCompletingSession] = useState<Session | null>(null);
  const [mentorNotes, setMentorNotes] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mentorshipsRes = await api.get('/mentorships?status=ACTIVE');
      const activeMentorships: Mentorship[] = mentorshipsRes?.data || [];
      setMentorships(activeMentorships);

      if (activeMentorships.length > 0) {
        const sessionPromises = activeMentorships.map((m) =>
          api.get(`/mentorships/${m._id}/sessions`).catch(() => ({ data: [] }))
        );
        const sessionResults = await Promise.all(sessionPromises);
        const allSessions = sessionResults.flatMap((r) => r.data || []);
        allSessions.sort(
          (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
        );
        setSessions(allSessions);
      }
    } catch (err) {
      console.error('Fetch mentor sessions error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCompleteSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingSession) return;

    setActionLoading(true);
    try {
      await api.patch(`/sessions/${completingSession._id}/status`, {
        status: 'COMPLETED',
      });
      if (mentorNotes.trim()) {
        await api.patch(`/sessions/${completingSession._id}/notes`, {
          notes: mentorNotes.trim(),
        });
      }
      setCompletingSession(null);
      setMentorNotes('');
      fetchData();
    } catch (err: any) {
      alert(err?.message || 'Failed to complete session');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <Calendar className="w-3.5 h-3.5" />
          <span>Mentoring Sessions</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Session Management
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Review upcoming mentoring commitments, launch virtual video meetings, and log private session outcome notes.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-2">
          <Calendar className="w-8 h-8 text-slate-400 dark:text-zinc-600 mx-auto" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No sessions scheduled</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs">Sessions scheduled by you or your mentees will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const isCompleted = s.status === 'COMPLETED';
            return (
              <div
                key={s._id}
                className="bg-white dark:bg-[#111411] rounded-xl border border-slate-200 dark:border-white/10 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isCompleted
                          ? 'bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25'
                          : 'bg-blue-50 dark:bg-sky-500/10 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-sky-500/25'
                      }`}
                    >
                      {s.status}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {s.durationMinutes} min
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">{s.title}</h3>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 font-semibold flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600 dark:text-[#C2F542]" />
                    <span>{formatDateTime(s.scheduledAt)}</span>
                  </div>

                  {s.agenda && (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-[#090B09] p-3 rounded-lg border border-slate-200 dark:border-white/10 leading-relaxed">
                      <strong>Agenda:</strong> {s.agenda}
                    </p>
                  )}

                  {s.mentorNotes && (
                    <div className="text-xs text-slate-700 dark:text-zinc-300 bg-slate-50 dark:bg-[#090B09] p-2.5 rounded border border-slate-200 dark:border-white/10">
                      <strong>Your Mentor Notes:</strong> {s.mentorNotes}
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col justify-end items-end gap-2 shrink-0">
                  {s.meetingUrl && !isCompleted && (
                    <a
                      href={s.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-lg text-xs font-semibold shadow transition-colors flex items-center gap-1.5"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Start Meeting</span>
                    </a>
                  )}

                  {!isCompleted && (
                    <button
                      onClick={() => {
                        setCompletingSession(s);
                        setMentorNotes('');
                      }}
                      className="px-3.5 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-white/10 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542]" />
                      <span>Mark Complete & Add Notes</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Complete Session Modal */}
      {completingSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 relative animate-in fade-in duration-200">
            <button
              onClick={() => setCompletingSession(null)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-2 py-0.5 rounded uppercase">
                Session Completion
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Complete Session: {completingSession.title}
              </h2>
            </div>

            <form onSubmit={handleCompleteSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Private Mentor Notes & Action Summary
                </label>
                <textarea
                  rows={4}
                  value={mentorNotes}
                  onChange={(e) => setMentorNotes(e.target.value)}
                  placeholder="Record observations, student strengths, and recommended study areas..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCompletingSession(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold rounded-lg shadow disabled:opacity-40"
                >
                  {actionLoading ? 'Saving...' : 'Complete Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
