'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle, XCircle, Clock, Search, X } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function OfficerVerificationPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');

  // Decision Modal
  const [activeRequest, setActiveRequest] = useState<any | null>(null);
  const [decision, setDecision] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [reason, setReason] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchRequests = () => {
    setLoading(true);
    api.get('/verification-requests', {
      status: statusFilter || undefined,
    })
      .then((res) => {
        setRequests(res?.data || []);
      })
      .catch((err) => console.error('Fetch verification requests error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const handleOpenDecisionModal = (req: any, dec: 'APPROVED' | 'REJECTED') => {
    setActiveRequest(req);
    setDecision(dec);
    setReason(
      dec === 'APPROVED'
        ? 'Confirmed alumni graduation records with University Registrar.'
        : 'Additional documentation or transcript required.'
    );
    setSuccessMsg(null);
  };

  const handleSubmitDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;

    setActionLoading(true);
    try {
      await api.patch(`/verification-requests/${activeRequest._id}/decision`, {
        decision,
        reason,
      });
      setSuccessMsg(`Alumnus ${activeRequest.fullName} verification request ${decision.toLowerCase()} successfully.`);
      setTimeout(() => {
        setActiveRequest(null);
        fetchRequests();
      }, 1500);
    } catch (err: any) {
      alert(err?.message || 'Failed to submit decision.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Institutional Verification Gate</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Alumni Verification Queue
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Review alumni degree records, graduation years, and roll numbers before approving active mentoring privileges.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
        {['PENDING', 'APPROVED', 'REJECTED', ''].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              statusFilter === tab
                ? 'bg-slate-900 dark:bg-[#171C17] text-white shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10'
            }`}
          >
            {tab === '' ? 'All Records' : tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading verification queue...</div>
      ) : requests.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-2">
          <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-[#C2F542] mx-auto" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No records found</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs">There are no verification requests matching the selected filter.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10 text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#090B09] text-slate-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Alumnus Name</th>
                  <th className="px-6 py-3.5">Roll / Institutional ID</th>
                  <th className="px-6 py-3.5">Degree & Year</th>
                  <th className="px-6 py-3.5">Current Role & Company</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Officer Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                {requests.map((r) => {
                  const isPending = r.status === 'PENDING';
                  return (
                    <tr key={r._id} className="hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">{r.fullName}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">{r.userId?.email || 'Private Account'}</div>
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-slate-800 dark:text-zinc-100">
                        {r.institutionalId}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-800 dark:text-zinc-100">{r.degree}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">{r.department} • Class of '{r.graduationYear}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-800 dark:text-zinc-100">{r.currentRole}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">{r.currentCompany}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] uppercase ${
                            r.status === 'APPROVED'
                              ? 'bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25'
                              : r.status === 'PENDING'
                              ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25'
                              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isPending ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenDecisionModal(r, 'APPROVED')}
                              className="px-3 py-1.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-lg font-semibold text-xs transition-colors shadow-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleOpenDecisionModal(r, 'REJECTED')}
                              className="px-3 py-1.5 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-200 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 rounded-lg font-semibold text-xs transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-500 dark:text-zinc-500 text-[11px]">
                            Resolved on {formatDate(r.reviewedAt)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Decision Modal */}
      {activeRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 relative animate-in fade-in duration-200">
            <button
              onClick={() => setActiveRequest(null)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded uppercase ${
                decision === 'APPROVED' ? 'bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542]' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}>
                Verification Decision: {decision}
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {decision === 'APPROVED' ? 'Approve Alumni Status' : 'Reject Verification Request'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Alumnus: {activeRequest.fullName} ({activeRequest.institutionalId})
              </p>
            </div>

            {successMsg ? (
              <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-[#C2F542] shrink-0" />
                <span>{successMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitDecision} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Audit Log Reason / Verification Note
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-zinc-500 block mt-0.5">
                    This note is permanently recorded in the institutional audit log and visible to the alumnus.
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveRequest(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className={`px-5 py-2 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-40 transition-colors ${
                      decision === 'APPROVED' ? 'bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68]' : 'bg-rose-600 hover:bg-rose-500'
                    }`}
                  >
                    {actionLoading ? 'Recording Decision...' : `Confirm ${decision}`}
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
