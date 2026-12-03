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
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <Calendar className="w-3.5 h-3.5" />
          <span>Mentoring Sessions</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Session Management
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Review upcoming mentoring commitments, launch virtual video meetings, and log private session outcome notes.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-900 text-base">No sessions scheduled</h3>
          <p className="text-slate-500 text-xs">Sessions scheduled by you or your mentees will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const isCompleted = s.status === 'COMPLETED';
            return (
              <div
                key={s._id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                <div className="space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {s.status}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {s.durationMinutes} min
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">{s.title}</h3>
                  <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>{formatDateTime(s.scheduledAt)}</span>
                  </div>

                  {s.agenda && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      <strong>Agenda:</strong> {s.agenda}
                    </p>
                  )}

                  {s.mentorNotes && (
                    <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-200">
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
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-colors flex items-center gap-1.5"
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
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in duration-200">
            <button
              onClick={() => setCompletingSession(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                Session Completion
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Complete Session: {completingSession.title}
              </h2>
            </div>

            <form onSubmit={handleCompleteSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Private Mentor Notes & Action Summary
                </label>
                <textarea
                  rows={4}
                  value={mentorNotes}
                  onChange={(e) => setMentorNotes(e.target.value)}
                  placeholder="Record observations, student strengths, and recommended study areas..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCompletingSession(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-40"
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
