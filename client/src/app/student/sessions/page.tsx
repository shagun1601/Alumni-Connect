'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Video,
  CheckCircle,
  Plus,
  AlertCircle,
  X,
  Star,
  FileText,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Session, Mentorship } from '@/types';
import { formatDateTime, formatDate } from '@/lib/utils';

export default function StudentSessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // New Session Modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedMentorshipId, setSelectedMentorshipId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [agenda, setAgenda] = useState<string>('');
  const [scheduledAt, setScheduledAt] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [meetingUrl, setMeetingUrl] = useState<string>('');
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Feedback Modal
  const [feedbackSession, setFeedbackSession] = useState<Session | null>(null);
  const [overallRating, setOverallRating] = useState<number>(5);
  const [communicationRating, setCommunicationRating] = useState<number>(5);
  const [usefulnessRating, setUsefulnessRating] = useState<number>(5);
  const [goalProgressRating, setGoalProgressRating] = useState<number>(5);
  const [comments, setComments] = useState<string>('');
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mentorshipsRes = await api.get('/mentorships?status=ACTIVE');
      const activeMentorships: Mentorship[] = mentorshipsRes?.data || [];
      setMentorships(activeMentorships);

      if (activeMentorships.length > 0) {
        setSelectedMentorshipId(activeMentorships[0]._id);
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
      console.error('Fetch sessions error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      await api.post(`/mentorships/${selectedMentorshipId}/sessions`, {
        title,
        agenda,
        scheduledAt: new Date(scheduledAt).toISOString(),
        durationMinutes: Number(durationMinutes),
        meetingUrl,
      });

      setIsModalOpen(false);
      setTitle('');
      setAgenda('');
      setScheduledAt('');
      setMeetingUrl('');
      fetchData();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to schedule session.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackSession) return;

    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      await api.post(`/mentorships/${feedbackSession.mentorshipId}/feedback`, {
        sessionId: feedbackSession._id,
        overallRating,
        communicationRating,
        usefulnessRating,
        goalProgressRating,
        comments,
      });
      setFeedbackSuccess('Feedback submitted successfully. Thank you for helping improve the program!');
      setTimeout(() => {
        setFeedbackSession(null);
      }, 1800);
    } catch (err: any) {
      setFeedbackError(err?.message || 'Feedback submission failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>Session Management</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Mentoring Sessions
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
            Schedule 1-on-1 sessions, review agendas, access virtual meeting rooms, and record outcomes.
          </p>
        </div>

        {mentorships.length > 0 && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-lg text-sm font-semibold shadow transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Session</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading sessions calendar...</div>
      ) : sessions.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-500 mx-auto flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No sessions scheduled yet</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
            {mentorships.length > 0
              ? 'Click the "Schedule Session" button above to propose your next mentoring session.'
              : 'You need an active mentorship before scheduling sessions.'}
          </p>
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
                    <span className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {s.durationMinutes} minutes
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

                  {s.studentNotes && (
                    <div className="text-xs text-slate-500 dark:text-zinc-400 bg-emerald-50 dark:bg-[#C2F542]/10 p-2.5 rounded border border-emerald-200 dark:border-[#C2F542]/20">
                      <strong>Your Notes:</strong> {s.studentNotes}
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
                      <span>Join Meeting</span>
                    </a>
                  )}

                  {isCompleted && (
                    <button
                      onClick={() => setFeedbackSession(s)}
                      className="px-3.5 py-1.5 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-200 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Submit Session Feedback</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Session Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 relative animate-in fade-in duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-2 py-0.5 rounded uppercase">
                Schedule Session
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">Book a Mentorship Session</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Automatic schedule overlap conflict prevention enabled.
              </p>
            </div>

            {formError && (
              <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg text-rose-700 dark:text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. System Design Mock Interview"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Duration (Minutes)
                  </label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
                  >
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                    <option value={90}>90 Minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Meeting Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Agenda & Discussion Points
                </label>
                <textarea
                  rows={3}
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="Outline topics you'd like to cover with your mentor..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold rounded-lg shadow disabled:opacity-40"
                >
                  {formLoading ? 'Booking...' : 'Confirm Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Feedback Modal */}
      {feedbackSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 relative animate-in fade-in duration-200">
            <button
              onClick={() => setFeedbackSession(null)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded uppercase">
                Session Evaluation
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Feedback for: {feedbackSession.title}
              </h2>
            </div>

            {feedbackSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs flex items-center gap-2 font-medium">
                <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600 dark:text-[#C2F542]" />
                <span>{feedbackSuccess}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                {feedbackError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg text-rose-700 dark:text-rose-300 text-xs">
                    {feedbackError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">Overall Rating (1-5)</label>
                    <select
                      value={overallRating}
                      onChange={(e) => setOverallRating(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
                    >
                      <option value={5}>5 - Excellent</option>
                      <option value={4}>4 - Good</option>
                      <option value={3}>3 - Satisfactory</option>
                      <option value={2}>2 - Needs Improvement</option>
                      <option value={1}>1 - Poor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">Communication (1-5)</label>
                    <select
                      value={communicationRating}
                      onChange={(e) => setCommunicationRating(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
                    >
                      <option value={5}>5 - Outstanding</option>
                      <option value={4}>4 - Clear</option>
                      <option value={3}>3 - Average</option>
                      <option value={2}>2 - Rushed</option>
                      <option value={1}>1 - Unclear</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">Usefulness (1-5)</label>
                    <select
                      value={usefulnessRating}
                      onChange={(e) => setUsefulnessRating(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
                    >
                      <option value={5}>5 - Highly Actionable</option>
                      <option value={4}>4 - Informative</option>
                      <option value={3}>3 - Helpful</option>
                      <option value={2}>2 - Minimal Value</option>
                      <option value={1}>1 - Not Useful</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">Goal Progress (1-5)</label>
                    <select
                      value={goalProgressRating}
                      onChange={(e) => setGoalProgressRating(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
                    >
                      <option value={5}>5 - Substantial Progress</option>
                      <option value={4}>4 - Good Progress</option>
                      <option value={3}>3 - Some Progress</option>
                      <option value={2}>2 - Slow Progress</option>
                      <option value={1}>1 - No Progress</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Comments or Reflection
                  </label>
                  <textarea
                    rows={3}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Share any key takeaways or areas for future sessions..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedbackSession(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold rounded-lg shadow"
                  >
                    Submit Feedback
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
