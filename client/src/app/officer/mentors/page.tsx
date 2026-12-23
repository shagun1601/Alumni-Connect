'use client';

import React, { useEffect, useState } from 'react';
import { Users, Search, ShieldCheck, Briefcase, Filter } from 'lucide-react';
import { api } from '@/lib/api';
import { Mentor } from '@/types';

export default function OfficerMentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  const fetchMentors = () => {
    setLoading(true);
    api.get('/mentors', { search, page, limit: 15 })
      .then((res) => {
        setMentors(res?.data || []);
        setPagination(res?.pagination || null);
      })
      .catch((err) => console.error('Fetch mentors error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMentors();
  }, [page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C2F542]/10 text-[#C2F542] text-xs font-semibold mb-2">
          <Users className="w-3.5 h-3.5" />
          <span>Capacity & Participation Oversight</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Mentor Directory & Capacity Utilization
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          Monitor university mentor availability, active mentee quotas, and department representation.
        </p>
      </div>

      <div className="bg-[#111411] p-4 rounded-xl border border-white/10 shadow-sm flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); fetchMentors(); } }}
            placeholder="Search by mentor name, employer, or expertise..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-white/15 focus:outline-none focus:ring-2 focus:ring-[#C2F542] focus:border-[#C2F542]"
          />
        </div>
        <button
          onClick={() => { setPage(1); fetchMentors(); }}
          className="px-4 py-2 bg-[#171C17] text-white text-xs font-semibold rounded-lg hover:bg-white/10"
        >
          Search
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-zinc-500 text-sm">Loading mentors...</div>
      ) : (
        <div className="bg-[#111411] rounded-2xl border border-white/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-left text-xs">
              <thead className="bg-[#090B09] text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Mentor</th>
                  <th className="px-6 py-3.5">Employer & Role</th>
                  <th className="px-6 py-3.5">Degree & Dept</th>
                  <th className="px-6 py-3.5">Capacity Utilization</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {mentors.map((m) => {
                  const utilization = Math.round((m.currentMenteesCount / m.maxConcurrentMentees) * 100);
                  return (
                    <tr key={m.id} className="hover:bg-white/5">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-white">{m.fullName}</div>
                        <div className="text-[11px] text-zinc-500">Class of '{m.graduationYear}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-zinc-100">{m.currentRole}</div>
                        <div className="text-[11px] text-zinc-400">{m.currentCompany} ({m.industry})</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="text-zinc-100">{m.degree}</div>
                        <div className="text-[11px] text-zinc-400">{m.department}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">
                            {m.currentMenteesCount} / {m.maxConcurrentMentees}
                          </span>
                          <span className="text-[10px] text-zinc-500">({utilization}%)</span>
                        </div>
                        <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden mt-1">
                          <div
                            className={`h-full ${utilization >= 100 ? 'bg-rose-500' : 'bg-[#C2F542]'}`}
                            style={{ width: `${Math.min(100, utilization)}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            m.mentoringStatus === 'AVAILABLE'
                              ? 'bg-[#C2F542]/10 text-[#C2F542] border border-[#C2F542]/25'
                              : m.mentoringStatus === 'FULL'
                              ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/10 text-amber-300 border border-amber-500/25'
                          }`}
                        >
                          {m.mentoringStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-white/10 bg-[#111411] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-zinc-400">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.pages}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-white/10 bg-[#111411] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
