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
    return <div className="py-24 text-center text-slate-400 text-sm">Loading mentor profile...</div>;
  }

  if (error || !mentor) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
          {error || 'Mentor not found or is currently not verified.'}
        </div>
        <Link href="/student/mentors" className="text-sm font-semibold text-emerald-600 hover:underline">
          ← Back to Mentor Directory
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
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Mentor Directory</span>
      </Link>

      {/* Main Mentor Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> University Verified Alumnus
              </span>
              <span className="text-xs text-slate-400 font-medium">Class of '{mentor.graduationYear}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {mentor.fullName}
            </h1>
            <p className="text-sm text-slate-700 font-semibold flex items-center gap-1.5 pt-1">
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span>{mentor.currentRole} at <strong className="text-slate-900">{mentor.currentCompany}</strong></span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500 font-normal">{mentor.industry} ({mentor.yearsOfExperience} years experience)</span>
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <div>
              {isPaused ? (
                <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  Mentoring Paused
                </span>
              ) : isFull ? (
                <span className="text-xs font-bold text-rose-800 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                  Capacity Full ({mentor.currentMenteesCount}/{mentor.maxConcurrentMentees})
                </span>
              ) : (
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {mentor.availableCapacity} spots available
                </span>
              )}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              disabled={!canRequest}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow disabled:opacity-40 transition-colors"
            >
              Request Mentorship
            </button>
          </div>
        </div>

        {/* Biography */}
        <div>
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Professional Biography
          </h2>
          <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
            {mentor.bio}
          </p>
        </div>

        {/* Academic Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Alumni Degree</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">{mentor.degree}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Department</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">{mentor.department}</span>
          </div>
        </div>

        {/* Skills & Topics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Technical & Professional Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {mentor.skills?.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-200 text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Mentoring Topics Offered
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {mentor.mentoringTopics?.map((t) => (
                <span key={t} className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-800 border border-purple-200 text-xs font-medium">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Availability Windows */}
        {mentor.availabilityWindows && mentor.availabilityWindows.length > 0 && (
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>General Availability Windows</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {mentor.availabilityWindows.map((w, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                  <div className="font-bold text-slate-900">{w.dayOfWeek}</div>
                  <div className="text-slate-500 text-[11px] mt-0.5">{w.startTime} - {w.endTime} ({w.timezone || 'UTC'})</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Privacy Shield Notice */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2.5 text-xs text-slate-500">
          <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Protected by FERPA compliance. Mentorship communication is conducted inside the platform.
          </span>
        </div>
      </div>

      {/* Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                Mentorship Request
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Request Mentorship with {mentor.fullName}
              </h2>
            </div>

            {requestSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 font-medium">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{requestSuccess}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="space-y-4">
                {requestError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs">
                    {requestError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Mentoring Objective (Required, min 20 chars)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder="Describe your career goals, target interview timeline, and what you hope to achieve with this mentor..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Character count: {objective.length} (minimum 20 characters)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Topics
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {mentor.mentoringTopics?.map((topic) => (
                      <label
                        key={topic}
                        className={`text-xs px-2.5 py-1 rounded cursor-pointer border transition-colors ${
                          targetTopics.includes(topic)
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={requestLoading || objective.length < 20}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-40"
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
