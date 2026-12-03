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
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Explainable Matching Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Personalized Mentor Recommendations
        </h1>
        <p className="text-slate-500 text-sm mt-1 max-w-2xl">
          Mentors ranked mathematically according to career goal alignment (30%), skill overlap (25%), industry (20%), target role (15%), and availability (10%).
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">
          Computing multi-factor career matches...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center border border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">No matches found</h3>
          <p className="text-slate-500 text-xs">Ensure your career profile has target industries and skills filled out.</p>
          <Link
            href="/student/profile"
            className="inline-block px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold"
          >
            Update Career Profile
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {recommendations.map((item, index) => (
            <div
              key={item.mentor.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Mentor Details */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-900 text-white text-[11px] font-bold rounded">
                      Rank #{index + 1}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Alumnus
                    </span>
                    <span className="text-xs text-slate-400">Class of '{item.mentor.graduationYear}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-xl">{item.mentor.fullName}</h3>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.mentor.currentRole} at {item.mentor.currentCompany}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500">{item.mentor.industry} ({item.mentor.yearsOfExperience} yrs)</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.mentor.bio}
                  </p>

                  {/* Explainable match statement */}
                  <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-emerald-950 font-medium leading-relaxed">
                    <strong className="block text-emerald-800 font-bold mb-0.5">Why this mentor matched your profile:</strong>
                    {item.explanation}
                  </div>

                  {/* Matched tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.matchedSkills?.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium">
                        Skill match: {s}
                      </span>
                    ))}
                    {item.matchedTopics?.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-medium">
                        Topic: {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: Score breakdown and Request CTA */}
                <div className="lg:col-span-5 bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between h-full space-y-4">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Overall Match Score
                      </span>
                      <span className="text-2xl font-black text-emerald-600">
                        {item.score}%
                      </span>
                    </div>

                    {/* Breakdown bars */}
                    <div className="space-y-2 mt-3 text-xs">
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                          <span>Career Goals & Topics (30%)</span>
                          <span className="font-semibold">{item.breakdown.careerGoalsScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${item.breakdown.careerGoalsScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                          <span>Skills Alignment (25%)</span>
                          <span className="font-semibold">{item.breakdown.skillsScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${item.breakdown.skillsScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                          <span>Industry Alignment (20%)</span>
                          <span className="font-semibold">{item.breakdown.industryScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className="h-full bg-purple-500" style={{ width: `${item.breakdown.industryScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                          <span>Target Role Alignment (15%)</span>
                          <span className="font-semibold">{item.breakdown.targetRoleScore}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className="h-full bg-amber-500" style={{ width: `${item.breakdown.targetRoleScore}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Capacity: <strong className="text-slate-800">{item.mentor.availableCapacity} slots</strong>
                    </span>

                    <button
                      onClick={() => handleOpenRequestModal(item.mentor)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-colors flex items-center gap-1.5"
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in duration-200">
            <button
              onClick={() => setSelectedMentor(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                Mentorship Request
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Request Mentorship with {selectedMentor.fullName}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedMentor.currentRole} at {selectedMentor.currentCompany}
              </p>
            </div>

            {requestSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 font-medium">
                <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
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
                    placeholder="Briefly describe what you want to achieve through this mentorship..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Character count: {objective.length} (minimum 20 characters)
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMentor(null)}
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
