'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  Search,
  Filter,
  Briefcase,
  CheckCircle,
  X,
  ArrowUpRight,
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

  const fetchMentors = (searchOverride?: string) => {
    const querySearch = searchOverride !== undefined ? searchOverride : search;
    setLoading(true);
    api.get('/mentors', {
      search: querySearch,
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
    const initialSearch =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('search') || ''
        : '';
    if (initialSearch && !search) {
      setSearch(initialSearch);
      fetchMentors(initialSearch);
    } else {
      fetchMentors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-3">
          <Compass className="w-3.5 h-3.5" />
          <span>Verified Alumni Directory</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Browse Verified Alumni Mentors
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1 max-w-2xl">
          Search 50+ university alumni mentors. Private contact details are strictly protected; request mentorship through our controlled lifecycle workflow.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#111411]/95 p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-lg flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500 dark:text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, company, role, or skill (e.g. Google, React, AI, Python)..."
              className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-sm font-semibold shadow-sm dark:shadow-lime-glow transition-all cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="w-full md:w-auto flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500 dark:text-zinc-500 shrink-0" />
          <select
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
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
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">
          Loading verified alumni directory...
        </div>
      ) : mentors.length === 0 ? (
        <div className="bg-white dark:bg-[#111411]/95 rounded-2xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-emerald-600 dark:text-[#C2F542] mx-auto flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No mentors matched your query</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs">Try clearing your search terms or selecting another industry.</p>
          <button
            onClick={() => {
              setSearch('');
              setIndustry('');
              setPage(1);
            }}
            className="px-4 py-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white text-xs font-semibold rounded-xl transition-colors"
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
            const initials = (m.fullName || 'AM')
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={m.id}
                className="group rounded-2xl border border-slate-200 dark:border-white/10 bg-gradient-to-b from-white dark:from-[#1D221D] via-white dark:via-[#121512] to-slate-50 dark:to-[#0B0D0B] p-6 shadow-lg hover:border-emerald-400 dark:hover:border-[#C2F542]/50 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Pill Row */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-800 dark:text-zinc-200 bg-slate-100 dark:bg-black/50 px-3 py-1 rounded-full border border-slate-200 dark:border-white/10 truncate max-w-[65%]">
                      {m.currentRole}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-black/50 px-2.5 py-1 rounded-full border border-slate-200 dark:border-white/10 shrink-0">
                      {isPaused ? (
                        <>
                          <span>Paused</span>
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                        </>
                      ) : isFull ? (
                        <>
                          <span>Full ({m.currentMenteesCount}/{m.maxConcurrentMentees})</span>
                          <span className="w-2 h-2 rounded-full bg-rose-400" />
                        </>
                      ) : (
                        <>
                          <span>{m.availableCapacity} slots</span>
                          <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-[#C2F542]" />
                        </>
                      )}
                    </span>
                  </div>

                  {/* Editorial Profile Header */}
                  <div className="flex items-center gap-3.5 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-b from-slate-200 dark:from-zinc-400/25 to-slate-300 dark:to-zinc-800/60 border border-slate-300 dark:border-white/15 flex items-center justify-center text-sm font-bold text-slate-800 dark:text-zinc-200 shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/student/mentors/${m.id}`}
                        className="font-bold text-slate-900 dark:text-white text-lg hover:text-emerald-600 dark:hover:text-[#C2F542] transition-colors block truncate"
                      >
                        {m.fullName}
                      </Link>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 truncate">
                        <Briefcase className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-500 shrink-0" />
                        <span className="truncate">{m.currentCompany} &bull; Class of &apos;{m.graduationYear}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                    {m.industry} &bull; {m.yearsOfExperience} yrs experience
                  </div>

                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-3 line-clamp-3 leading-relaxed">
                    {m.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {m.skills?.slice(0, 4).map((s) => (
                      <span key={s} className="px-2.5 py-0.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 rounded-md text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                  <Link
                    href={`/student/mentors/${m.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-[#C2F542] transition-colors"
                  >
                    <span>Profile</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => handleOpenRequestModal(m)}
                    disabled={!canRequest}
                    className="px-4 py-2 rounded-xl bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold disabled:opacity-35 disabled:hover:bg-[#C2F542] transition-all cursor-pointer"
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
        <div className="flex justify-center items-center gap-3 pt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] text-slate-800 dark:text-zinc-200 hover:border-emerald-400 dark:hover:border-[#C2F542]/50 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Page {pagination.page} of {pagination.pages} ({pagination.total} mentors)
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.pages}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] text-slate-800 dark:text-zinc-200 hover:border-emerald-400 dark:hover:border-[#C2F542]/50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Mentorship Request Dialog Modal */}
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

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Target Topics Offered by Mentor
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMentor.mentoringTopics?.map((topic) => (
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
