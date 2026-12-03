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
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <Users className="w-3.5 h-3.5" />
          <span>Capacity & Participation Oversight</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Mentor Directory & Capacity Utilization
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Monitor university mentor availability, active mentee quotas, and department representation.
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); fetchMentors(); } }}
            placeholder="Search by mentor name, employer, or expertise..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          onClick={() => { setPage(1); fetchMentors(); }}
          className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
        >
          Search
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading mentors...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Mentor</th>
                  <th className="px-6 py-3.5">Employer & Role</th>
                  <th className="px-6 py-3.5">Degree & Dept</th>
                  <th className="px-6 py-3.5">Capacity Utilization</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mentors.map((m) => {
                  const utilization = Math.round((m.currentMenteesCount / m.maxConcurrentMentees) * 100);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-slate-900">{m.fullName}</div>
                        <div className="text-[11px] text-slate-400">Class of '{m.graduationYear}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-slate-800">{m.currentRole}</div>
                        <div className="text-[11px] text-slate-500">{m.currentCompany} ({m.industry})</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="text-slate-800">{m.degree}</div>
                        <div className="text-[11px] text-slate-500">{m.department}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {m.currentMenteesCount} / {m.maxConcurrentMentees}
                          </span>
                          <span className="text-[10px] text-slate-400">({utilization}%)</span>
                        </div>
                        <div className="w-24 h-1.5 rounded-full bg-slate-100 overflow-hidden mt-1">
                          <div
                            className={`h-full ${utilization >= 100 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(100, utilization)}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            m.mentoringStatus === 'AVAILABLE'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : m.mentoringStatus === 'FULL'
                              ? 'bg-rose-50 text-rose-800 border border-rose-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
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
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 bg-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-600">
            Page {pagination.page} of {pagination.pages}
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
    </div>
  );
}
