'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  Briefcase,
  Target,
  Clock,
  ArrowRight,
  Info,
  CheckCircle,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { MatchRecommendation, Mentor } from '@/types';

export default function StudentMatchesPage() {
  const [recommendations, setRecommendations] = useState<MatchRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Request Modal State
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [objective, setObjective] = useState<string>('');
  const [targetTopics, setTargetTopics] = useState<string[]>([]);
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/matching/recommendations')
      .then((res) => {
        setRecommendations(res?.data || []);
      })
      .catch((err) => console.error('Fetch recommendations error:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenRequestModal = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setObjective('');
    setTargetTopics(mentor.mentoringTopics?.slice(0, 2) || []);
    setRequestSuccess(null);
    setRequestError(null);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;

    setRequestLoading(true);
    setRequestError(null);
    setRequestSuccess(null);

    try {
      await api.post('/requests', {
        mentorId: selectedMentor.id,
        objective,
        targetTopics: targetTopics.length > 0 ? targetTopics : ['Career Growth'],
      });
      setRequestSuccess('Mentorship request sent successfully! Mentor has been notified.');
      setTimeout(() => {
        setSelectedMentor(null);
      }, 2000);
    } catch (err: any) {
      setRequestError(err?.message || 'Failed to submit mentorship request.');
    } finally {
      setRequestLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Explainable Matching Engine</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Personalized Mentor Recommendations
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1 max-w-2xl">
          Mentors ranked mathematically according to career goal alignment (30%), skill overlap (25%), industry (20%), target role (15%), and availability (10%).
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">
          Computing multi-factor career matches...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="bg-white dark:bg-[#111411]/95 p-12 rounded-2xl text-center border border-slate-200 dark:border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-emerald-600 dark:text-[#C2F542] mx-auto flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No matches found</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs">Ensure your career profile has target industries and skills filled out.</p>
          <Link
            href="/student/profile"
            className="inline-block px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black rounded-xl text-xs font-semibold shadow-sm dark:shadow-lime-glow"
          >
            Update Career Profile
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {recommendations.map((item, index) => (
            <div
              key={item.mentor.id}
              className="bg-white dark:bg-[#111411]/95 rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-lg hover:border-emerald-300 dark:hover:border-[#C2F542]/40 transition-all"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Mentor Details */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black text-[11px] font-bold rounded-full">
                      Rank #{index + 1}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-[#C2F542]/25">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified Alumnus
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-500">Class of &apos;{item.mentor.graduationYear}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-xl">{item.mentor.fullName}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700 dark:text-zinc-300">
                    <Briefcase className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-500" />
                    <span>{item.mentor.currentRole} at <strong className="text-slate-900 dark:text-white">{item.mentor.currentCompany}</strong></span>
                    <span className="text-slate-400 dark:text-zinc-600">&bull;</span>
                    <span className="text-slate-500 dark:text-zinc-400">{item.mentor.industry} ({item.mentor.yearsOfExperience} yrs)</span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {item.mentor.bio}
                  </p>

                  {/* Explainable match statement */}
                  <div className="p-3.5 bg-slate-50 dark:bg-[#090B09] border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-xs text-slate-800 dark:text-zinc-200 leading-relaxed">
                    <strong className="block text-emerald-600 dark:text-[#C2F542] font-semibold mb-0.5">Why this mentor matched your profile:</strong>
                    {item.explanation}
                  </div>

                  {/* Matched tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.matchedSkills?.map((s) => (
                      <span key={s} className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/15 text-[11px] font-medium">
                        Skill match: {s}
                      </span>
                    ))}
                    {item.matchedTopics?.map((t) => (
                      <span key={t} className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25 text-[11px] font-medium">
                        Topic: {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: Score breakdown and Request CTA */}
                <div className="lg:col-span-5 bg-slate-50 dark:bg-[#090B09] p-5 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col justify-between h-full space-y-4">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                      <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                        Overall Match Score
                      </span>
                      <span className="text-3xl font-bold text-emerald-600 dark:text-[#C2F542]">
                        {item.score}%
                      </span>
                    </div>

                    {/* Breakdown bars */}
                    <div className="space-y-2.5 mt-3 text-xs">
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                          <span>Career Goals & Topics (30%)</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{item.breakdown.careerGoalsScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div className="h-full bg-emerald-600 dark:bg-[#C2F542]" style={{ width: `${item.breakdown.careerGoalsScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                          <span>Skills Alignment (25%)</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{item.breakdown.skillsScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div className="h-full bg-sky-400" style={{ width: `${item.breakdown.skillsScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                          <span>Industry Alignment (20%)</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{item.breakdown.industryScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div className="h-full bg-purple-400" style={{ width: `${item.breakdown.industryScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                          <span>Target Role Alignment (15%)</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{item.breakdown.targetRoleScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div className="h-full bg-amber-400" style={{ width: `${item.breakdown.targetRoleScore}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      Capacity: <strong className="text-slate-900 dark:text-white">{item.mentor.availableCapacity} slots</strong>
                    </span>

                    <button
                      onClick={() => handleOpenRequestModal(item.mentor)}
                      className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-xs font-semibold shadow-sm dark:shadow-lime-glow transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Request Mentorship</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Modal */}
      {selectedMentor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-300 dark:border-white/15 relative">
            <button
              onClick={() => setSelectedMentor(null)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 px-2.5 py-0.5 rounded-full uppercase">
                Mentorship Request
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                Request Mentorship with {selectedMentor.fullName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                {selectedMentor.currentRole} at {selectedMentor.currentCompany}
              </p>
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
                    placeholder="Briefly describe what you want to achieve through this mentorship..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-zinc-500 block mt-1">
                    Character count: {objective.length} (minimum 20 characters)
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMentor(null)}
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
