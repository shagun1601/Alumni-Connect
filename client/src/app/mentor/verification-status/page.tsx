'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Clock, XCircle, CheckCircle, FileText, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function MentorVerificationStatusPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Resubmit state
  const [institutionalId, setInstitutionalId] = useState('');
  const [graduationYear, setGraduationYear] = useState(2019);
  const [degree, setDegree] = useState('B.S. Computer Science');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [documentNote, setDocumentNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const fetchStatus = () => {
    setLoading(true);
    api.get('/alumni/verification-status')
      .then((res) => {
        setData(res?.data || null);
      })
      .catch((err) => console.error('Fetch verification status error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitSuccess(null);
    try {
      await api.post('/alumni/verify', {
        institutionalId,
        graduationYear: Number(graduationYear),
        degree,
        department,
        currentCompany,
        currentRole,
        documentNote,
      });
      setSubmitSuccess('Verification request submitted successfully. An Alumni Officer will review your records.');
      fetchStatus();
    } catch (err: any) {
      alert(err?.message || 'Failed to submit verification request.');
    } finally {
      setSubmitting(false);
    }
  };

  const status = data?.verificationStatus || 'PENDING';
  const request = data?.request;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Institutional Alumni Governance</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Alumni Verification Status
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Only university-verified alumni can accept mentorship requests and appear in student search directories.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading verification records...</div>
      ) : (
        <div className="space-y-6">
          {/* Status Hero Card */}
          <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                {status === 'APPROVED' ? (
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-[#C2F542]/15 text-emerald-600 dark:text-[#C2F542] flex items-center justify-center">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                ) : status === 'PENDING' ? (
                  <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Clock className="w-7 h-7" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <XCircle className="w-7 h-7" />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {status === 'APPROVED'
                      ? 'Verified Alumni Mentor'
                      : status === 'PENDING'
                      ? 'Verification Pending Review'
                      : 'Verification Action Required'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    {status === 'APPROVED'
                      ? 'Your alumni credentials have been confirmed by the Alumni Relations Office.'
                      : status === 'PENDING'
                      ? 'An Alumni Relations Officer has your record in their review queue.'
                      : 'Your verification request could not be approved with the supplied documentation.'}
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  status === 'APPROVED'
                    ? 'bg-emerald-100 dark:bg-[#C2F542]/15 text-emerald-600 dark:text-[#C2F542]'
                    : status === 'PENDING'
                    ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {status}
              </span>
            </div>

            {/* Request Summary Information */}
            {request && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-[#090B09] rounded-lg border border-slate-200 dark:border-white/10">
                  <span className="text-slate-500 dark:text-zinc-400 block mb-0.5 font-medium">Institutional Roll ID</span>
                  <span className="font-bold text-slate-800 dark:text-zinc-100">{request.institutionalId}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-[#090B09] rounded-lg border border-slate-200 dark:border-white/10">
                  <span className="text-slate-500 dark:text-zinc-400 block mb-0.5 font-medium">Degree & Year</span>
                  <span className="font-bold text-slate-800 dark:text-zinc-100">{request.degree} ('{request.graduationYear})</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-[#090B09] rounded-lg border border-slate-200 dark:border-white/10">
                  <span className="text-slate-500 dark:text-zinc-400 block mb-0.5 font-medium">Department</span>
                  <span className="font-bold text-slate-800 dark:text-zinc-100">{request.department}</span>
                </div>
              </div>
            )}

            {/* Officer Decision Reason / Notes */}
            {request?.reviewDecisionReason && (
              <div className="p-4 bg-slate-50 dark:bg-[#090B09] rounded-xl border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-zinc-300 space-y-1">
                <strong className="block text-slate-900 dark:text-white font-semibold">Alumni Officer Note:</strong>
                <p>"{request.reviewDecisionReason}"</p>
                {request.reviewedAt && (
                  <span className="text-[10px] text-slate-500 dark:text-zinc-500 block pt-1">
                    Reviewed on {formatDate(request.reviewedAt)}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* If rejected or unsubmitted, render resubmission form */}
          {status !== 'APPROVED' && (
            <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 p-8 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Submit Documentation or Update Roll Number
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Provide your institutional alumni record for officer confirmation against registrar records.
              </p>

              {submitSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-lg text-emerald-600 dark:text-[#C2F542] text-xs">
                  {submitSuccess}
                </div>
              )}

              <form onSubmit={handleResubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Institutional ID / Roll Number
                    </label>
                    <input
                      type="text"
                      required
                      value={institutionalId}
                      onChange={(e) => setInstitutionalId(e.target.value)}
                      placeholder="e.g. ALUM-2018-091"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      required
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Current Company
                    </label>
                    <input
                      type="text"
                      required
                      value={currentCompany}
                      onChange={(e) => setCurrentCompany(e.target.value)}
                      placeholder="e.g. Google"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Current Job Title
                    </label>
                    <input
                      type="text"
                      required
                      value={currentRole}
                      onChange={(e) => setCurrentRole(e.target.value)}
                      placeholder="e.g. Staff Engineer"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Document or Verification Notes
                  </label>
                  <textarea
                    rows={2}
                    value={documentNote}
                    onChange={(e) => setDocumentNote(e.target.value)}
                    placeholder="Provide degree transcript links or student ID details..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-lg text-xs font-semibold shadow disabled:opacity-40"
                >
                  {submitting ? 'Submitting...' : 'Submit Verification Request'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
