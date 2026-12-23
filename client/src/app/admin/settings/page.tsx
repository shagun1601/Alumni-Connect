'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle, AlertCircle, Play, Sliders } from 'lucide-react';
import { api } from '@/lib/api';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  // Matching Weights State
  const [weights, setWeights] = useState({
    careerGoalsWeight: 0.30,
    skillsWeight: 0.25,
    industryWeight: 0.20,
    targetRoleWeight: 0.15,
    availabilityWeight: 0.10,
  });

  // Limit States
  const [maxPendingRequests, setMaxPendingRequests] = useState(3);
  const [requestExpiryDays, setRequestExpiryDays] = useState(7);
  const [engagementThresholdDays, setEngagementThresholdDays] = useState(14);

  // Job status
  const [jobRunning, setJobRunning] = useState(false);
  const [jobResult, setJobResult] = useState<string | null>(null);

  const fetchSettings = () => {
    setLoading(true);
    api.get('/admin/settings')
      .then((res) => {
        const list = res?.data || [];
        setSettings(list);

        const w = list.find((s: any) => s.key === 'MATCHING_WEIGHTS');
        if (w?.value) setWeights(w.value);

        const pr = list.find((s: any) => s.key === 'MAX_STUDENT_PENDING_REQUESTS');
        if (pr?.value) setMaxPendingRequests(Number(pr.value));

        const ed = list.find((s: any) => s.key === 'REQUEST_EXPIRY_DAYS');
        if (ed?.value) setRequestExpiryDays(Number(ed.value));

        const eth = list.find((s: any) => s.key === 'ENGAGEMENT_INACTIVITY_DAYS');
        if (eth?.value) setEngagementThresholdDays(Number(eth.value));
      })
      .catch((err) => console.error('Fetch settings error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);

    try {
      await Promise.all([
        api.put('/admin/settings', {
          key: 'MATCHING_WEIGHTS',
          value: weights,
          description: 'Multi-factor matching weights',
        }),
        api.put('/admin/settings', {
          key: 'MAX_STUDENT_PENDING_REQUESTS',
          value: maxPendingRequests,
          description: 'Maximum concurrent student pending requests',
        }),
        api.put('/admin/settings', {
          key: 'REQUEST_EXPIRY_DAYS',
          value: requestExpiryDays,
          description: 'Days before unanswered requests expire',
        }),
        api.put('/admin/settings', {
          key: 'ENGAGEMENT_INACTIVITY_DAYS',
          value: engagementThresholdDays,
          description: 'Inactivity days threshold for engagement audit',
        }),
      ]);
      setSuccess('System configuration parameters saved successfully.');
      fetchSettings();
    } catch (err: any) {
      alert(err?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTriggerExpiry = async () => {
    setJobRunning(true);
    setJobResult(null);
    try {
      const res = await api.post('/admin/jobs/expire-requests');
      setJobResult(res?.message || 'Request expiry job completed.');
    } catch (err: any) {
      alert(err?.message || 'Failed to run expiry job');
    } finally {
      setJobRunning(false);
    }
  };

  const totalWeight = Math.round(
    (weights.careerGoalsWeight +
      weights.skillsWeight +
      weights.industryWeight +
      weights.targetRoleWeight +
      weights.availabilityWeight) *
      100
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <Settings className="w-3.5 h-3.5" />
          <span>System Governance</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          System Configuration & Matching Engine Settings
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Adjust the matching algorithm scoring weights, throttling thresholds, and execute background tasks.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-[#C2F542] shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {jobResult && (
        <div className="p-4 bg-blue-50 dark:bg-sky-500/10 border border-blue-200 dark:border-sky-500/25 rounded-xl text-blue-700 dark:text-sky-300 text-xs flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0" />
          <span>{jobResult}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Matching Algorithm Weights */}
        <div className="bg-white dark:bg-[#111411] p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-white/10">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-600 dark:text-[#C2F542]" />
                <span>Explainable Matching Algorithm Weights</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-500">Total weight sum should equal 100%</p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                totalWeight === 100 ? 'bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542]' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300'
              }`}
            >
              Sum: {totalWeight}%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-zinc-300">
                <span>Career Goals & Mentoring Topics Alignment</span>
                <span>{Math.round(weights.careerGoalsWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.05"
                value={weights.careerGoalsWeight}
                onChange={(e) => setWeights({ ...weights, careerGoalsWeight: parseFloat(e.target.value) })}
                className="w-full accent-emerald-600 dark:accent-[#C2F542]"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-zinc-300">
                <span>Skills & Technical Expertise Overlap</span>
                <span>{Math.round(weights.skillsWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.05"
                value={weights.skillsWeight}
                onChange={(e) => setWeights({ ...weights, skillsWeight: parseFloat(e.target.value) })}
                className="w-full accent-emerald-600 dark:accent-[#C2F542]"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-zinc-300">
                <span>Target Industry Alignment</span>
                <span>{Math.round(weights.industryWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.05"
                value={weights.industryWeight}
                onChange={(e) => setWeights({ ...weights, industryWeight: parseFloat(e.target.value) })}
                className="w-full accent-emerald-600 dark:accent-[#C2F542]"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-zinc-300">
                <span>Target Job Role Fit</span>
                <span>{Math.round(weights.targetRoleWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.05"
                value={weights.targetRoleWeight}
                onChange={(e) => setWeights({ ...weights, targetRoleWeight: parseFloat(e.target.value) })}
                className="w-full accent-emerald-600 dark:accent-[#C2F542]"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-zinc-300">
                <span>Availability & Format Compatibility</span>
                <span>{Math.round(weights.availabilityWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.05"
                value={weights.availabilityWeight}
                onChange={(e) => setWeights({ ...weights, availabilityWeight: parseFloat(e.target.value) })}
                className="w-full accent-emerald-600 dark:accent-[#C2F542]"
              />
            </div>
          </div>
        </div>

        {/* Throttling & Inactivity Thresholds */}
        <div className="bg-white dark:bg-[#111411] p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-slate-200 dark:border-white/10">
            Lifecycle & Policy Thresholds
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Max Student Pending Requests
              </label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={maxPendingRequests}
                onChange={(e) => setMaxPendingRequests(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15"
              />
              <span className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1 block">Prevents mentor request spam</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Request Expiry (Days)
              </label>
              <input
                type="number"
                min="1"
                max="30"
                required
                value={requestExpiryDays}
                onChange={(e) => setRequestExpiryDays(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15"
              />
              <span className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1 block">Auto-expires unanswered requests</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Engagement Inactivity (Days)
              </label>
              <input
                type="number"
                min="7"
                max="60"
                required
                value={engagementThresholdDays}
                onChange={(e) => setEngagementThresholdDays(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15"
              />
              <span className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1 block">Flags cohort as Needs Attention</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black font-semibold rounded-lg text-sm shadow transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Configuration Changes'}</span>
        </button>
      </form>

      {/* Manual Job Execution Card */}
      <div className="bg-white dark:bg-[#111411] p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-slate-200 dark:border-white/10">
          Scheduled Background Job Execution
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Background jobs run automatically on schedule. You may also trigger maintenance manually for immediate evaluation:
        </p>

        <div className="flex gap-3 pt-1">
          <button
            onClick={handleTriggerExpiry}
            disabled={jobRunning}
            className="px-4 py-2 bg-slate-900 dark:bg-[#171C17] hover:bg-slate-700 dark:hover:bg-white/10 text-white rounded-lg text-xs font-semibold shadow flex items-center gap-1.5 disabled:opacity-40"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Execute Request Expiry Job</span>
          </button>
        </div>
      </div>
    </div>
  );
}
