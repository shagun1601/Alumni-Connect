'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  Search,
  Filter,
  ShieldCheck,
  Briefcase,
  Users,
  CheckCircle,
  X,
  Clock,
  Sparkles,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Mentor } from '@/types';

export default function MentorDirectoryPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [industry, setIndustry] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [pagination, setPagination] = useState<any>(null);

  // Request Modal State
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [objective, setObjective] = useState<string>('');
  const [targetTopics, setTargetTopics] = useState<string[]>([]);
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  const fetchMentors = () => {
    setLoading(true);
    api.get('/mentors', {
      search,
      industry,
      page,
      limit: 12,
    })
      .then((res) => {
        setMentors(res?.data || []);
        setPagination(res?.pagination || null);
      })
      .catch((err) => console.error('Fetch mentors error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMentors();
  }, [page, industry]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMentors();
  };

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
        targetTopics: targetTopics.length > 0 ? targetTopics : ['General Mentorship'],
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
      {/* Page Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <Compass className="w-3.5 h-3.5" />
          <span>Verified Alumni Directory</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Browse Verified Alumni Mentors
        </h1>
        <p className="text-slate-500 text-sm mt-1 max-w-2xl">
          Search over 50+ university alumni mentors. Private contact details are strictly protected; request mentorship through our controlled lifecycle workflow.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, company, role, or skill (e.g. Google, React, AI, Python)..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="w-full md:w-auto flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-700"
          >
            <option value="">All Industries</option>
            <option value="Software Technology">Software Technology</option>
            <option value="Artificial Intelligence">Artificial Intelligence</option>
            <option value="Cloud Computing">Cloud Computing</option>
            <option value="Financial Technology">Financial Technology</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Healthcare Technology">Healthcare Technology</option>
            <option value="Enterprise Software">Enterprise Software</option>
          </select>
        </div>
      </div>

      {/* Mentor Cards Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">
          Loading verified alumni directory...
        </div>
      ) : mentors.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">No mentors matched your query</h3>
          <p className="text-slate-500 text-xs">Try clearing your search terms or selecting another industry.</p>
          <button
            onClick={() => {
              setSearch('');
              setIndustry('');
              setPage(1);
            }}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map((m) => {
            const isFull = m.currentMenteesCount >= m.maxConcurrentMentees;
            const isPaused = m.mentoringStatus === 'PAUSED';
            const canRequest = !isFull && !isPaused;

            return (
              <div
                key={m.id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Alumnus
                    </span>
                    <span className="text-xs text-slate-500 font-medium">Class of '{m.graduationYear}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">{m.fullName}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mt-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>{m.currentRole} at <strong className="text-slate-900">{m.currentCompany}</strong></span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {m.industry} • {m.yearsOfExperience} yrs experience
                  </div>

                  <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                    {m.bio}
                  </p>

                  <div className="flex flex-wrap gap-1 mt-4">
                    {m.skills?.slice(0, 4).map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-700 rounded text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    {isPaused ? (
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                        Mentoring Paused
                      </span>
                    ) : isFull ? (
                      <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                        Capacity Full ({m.currentMenteesCount}/{m.maxConcurrentMentees})
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {m.availableCapacity} spots available
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleOpenRequestModal(m)}
                    disabled={!canRequest}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-40 disabled:hover:bg-emerald-600 transition-colors"
                  >
                    Request Mentorship
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 bg-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-600">
            Page {pagination.page} of {pagination.pages} ({pagination.total} mentors)
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.pages}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 bg-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Mentorship Request Dialog Modal */}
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
                    placeholder="Briefly describe what you want to achieve through this mentorship (e.g. Preparing for software engineering interviews, architectural portfolio review, career roadmap guidance)..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Character count: {objective.length} (minimum 20 characters)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Topics Offered by Mentor
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMentor.mentoringTopics?.map((topic) => (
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
