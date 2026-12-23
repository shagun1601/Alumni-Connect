'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Briefcase,
  GraduationCap,
  Calendar,
  Clock,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  X,
  Lock,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Mentor } from '@/types';

export default function MentorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const mentorId = params.id as string;

  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Request modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [objective, setObjective] = useState('');
  const [targetTopics, setTargetTopics] = useState<string[]>([]);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  useEffect(() => {
    if (mentorId) {
      setLoading(true);
      api.get(`/mentors/${mentorId}`)
        .then((res) => {
          setMentor(res?.data || null);
          if (res?.data?.mentoringTopics) {
            setTargetTopics(res.data.mentoringTopics.slice(0, 2));
          }
        })
        .catch((err) => {
          setError(err?.message || 'Failed to load mentor profile.');
        })
        .finally(() => setLoading(false));
    }
  }, [mentorId]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentor) return;

    setRequestLoading(true);
    setRequestError(null);
    setRequestSuccess(null);

    try {
      await api.post('/requests', {
        mentorId: mentor.id,
        objective,
        targetTopics: targetTopics.length > 0 ? targetTopics : ['General Mentorship'],
      });
      setRequestSuccess('Mentorship request submitted successfully! Your mentor has been notified.');
      setTimeout(() => {
        setIsModalOpen(false);
        router.push('/student/requests');
      }, 1800);
    } catch (err: any) {
      setRequestError(err?.message || 'Failed to submit request.');
    } finally {
      setRequestLoading(false);
    }
  };

  if (loading) {
    return <div className="py-24 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading mentor profile...</div>;
  }

  if (error || !mentor) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-2xl text-rose-700 dark:text-rose-300 text-sm">
          {error || 'Mentor not found or is currently not verified.'}
        </div>
        <Link href="/student/mentors" className="text-sm font-semibold text-emerald-600 dark:text-[#C2F542] hover:underline">
          &larr; Back to Mentor Directory
        </Link>
      </div>
    );
  }

  const isFull = mentor.currentMenteesCount >= mentor.maxConcurrentMentees;
  const isPaused = mentor.mentoringStatus === 'PAUSED';
  const canRequest = !isFull && !isPaused;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        href="/student/mentors"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-[#C2F542] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Mentor Directory</span>
      </Link>

      {/* Main Mentor Card */}
      <div className="bg-white dark:bg-[#111411]/95 rounded-2xl border border-slate-200 dark:border-white/10 p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-3 py-1 rounded-full border border-emerald-200 dark:border-[#C2F542]/25">
                <ShieldCheck className="w-3.5 h-3.5" /> University Verified Alumnus
              </span>
              <span className="text-xs text-slate-500 dark:text-zinc-500 font-medium">Class of &apos;{mentor.graduationYear}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {mentor.fullName}
            </h1>
            <p className="text-sm text-slate-700 dark:text-zinc-300 font-medium flex flex-wrap items-center gap-1.5 pt-1">
              <Briefcase className="w-4 h-4 text-emerald-600 dark:text-[#C2F542]" />
              <span>{mentor.currentRole} at <strong className="text-slate-900 dark:text-white">{mentor.currentCompany}</strong></span>
              <span className="text-slate-400 dark:text-zinc-600">&bull;</span>
              <span className="text-slate-500 dark:text-zinc-400 font-normal">{mentor.industry} ({mentor.yearsOfExperience} years experience)</span>
            </p>
          </div>

          <div className="flex flex-col items-end gap-2.5 shrink-0">
            <div>
              {isPaused ? (
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-500/25">
                  Mentoring Paused
                </span>
              ) : isFull ? (
                <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 px-3 py-1 rounded-full border border-rose-200 dark:border-rose-500/25">
                  Capacity Full ({mentor.currentMenteesCount}/{mentor.maxConcurrentMentees})
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-3 py-1 rounded-full border border-emerald-200 dark:border-[#C2F542]/25">
                  {mentor.availableCapacity} spots available
                </span>
              )}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              disabled={!canRequest}
              className="px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-xs font-semibold shadow-sm dark:shadow-lime-glow disabled:opacity-40 transition-all cursor-pointer"
            >
              Request Mentorship
            </button>
          </div>
        </div>

        {/* Biography */}
        <div>
          <h2 className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
            Professional Biography
          </h2>
          <p className="text-slate-700 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
            {mentor.bio}
          </p>
        </div>

        {/* Academic Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-[#090B09] rounded-xl border border-slate-200 dark:border-white/10 text-xs">
          <div>
            <span className="text-slate-500 dark:text-zinc-500 block font-medium">Alumni Degree</span>
            <span className="font-semibold text-slate-900 dark:text-white text-sm mt-0.5 block">{mentor.degree}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-zinc-500 block font-medium">Department</span>
            <span className="font-semibold text-slate-900 dark:text-white text-sm mt-0.5 block">{mentor.department}</span>
          </div>
        </div>

        {/* Skills & Topics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2.5">
              Technical &amp; Professional Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {mentor.skills?.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-white/10 text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2.5">
              Mentoring Topics Offered
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {mentor.mentoringTopics?.map((t) => (
                <span key={t} className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25 text-xs font-medium">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Availability Windows */}
        {mentor.availabilityWindows && mentor.availabilityWindows.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542]" />
              <span>General Availability Windows</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {mentor.availabilityWindows.map((w, idx) => (
                <div key={idx} className="p-3 bg-slate-50 dark:bg-[#090B09] rounded-xl border border-slate-200 dark:border-white/10 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">{w.dayOfWeek}</div>
                  <div className="text-slate-500 dark:text-zinc-400 text-[11px] mt-0.5">{w.startTime} - {w.endTime} ({w.timezone || 'UTC'})</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Privacy Shield Notice */}
        <div className="p-3.5 bg-slate-50 dark:bg-[#090B09] rounded-xl border border-slate-200 dark:border-white/10 flex items-center gap-2.5 text-xs text-slate-500 dark:text-zinc-400">
          <Lock className="w-4 h-4 text-emerald-600 dark:text-[#C2F542] shrink-0" />
          <span>
            Protected by FERPA compliance. Mentorship communication is conducted inside the platform.
          </span>
        </div>
      </div>

      {/* Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-300 dark:border-white/15 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 px-2.5 py-0.5 rounded-full uppercase">
                Mentorship Request
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                Request Mentorship with {mentor.fullName}
              </h2>
            </div>

            {requestSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/30 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs flex items-center gap-2 font-medium">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span>{requestSuccess}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="space-y-4">
                {requestError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl text-rose-700 dark:text-rose-300 text-xs">
                    {requestError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Your Mentoring Objective (Required, min 20 chars)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder="Describe your career goals, target interview timeline, and what you hope to achieve with this mentor..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-zinc-500 block mt-1">
                    Character count: {objective.length} (minimum 20 characters)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Target Topics
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {mentor.mentoringTopics?.map((topic) => (
                      <label
                        key={topic}
                        className={`text-xs px-3 py-1 rounded-full cursor-pointer border transition-colors ${
                          targetTopics.includes(topic)
                            ? 'bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black font-semibold border-emerald-600 dark:border-[#C2F542]'
                            : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={targetTopics.includes(topic)}
                          onChange={() => {
                            if (targetTopics.includes(topic)) {
                              setTargetTopics(targetTopics.filter((t) => t !== topic));
                            } else {
                              setTargetTopics([...targetTopics, topic]);
                            }
                          }}
                        />
                        {topic}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={requestLoading || objective.length < 20}
                    className="px-5 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold rounded-xl shadow-sm dark:shadow-lime-glow disabled:opacity-40 cursor-pointer"
                  >
                    {requestLoading ? 'Submitting...' : 'Send Request'}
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
