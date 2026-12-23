'use client';

import React, { useEffect, useState } from 'react';
import { Settings, CheckCircle, AlertCircle, Clock, Save, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Mentor } from '@/types';

export default function MentorCapacityPage() {
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [maxMentees, setMaxMentees] = useState<number>(3);
  const [mentoringStatus, setMentoringStatus] = useState<string>('AVAILABLE');
  const [availabilityWindows, setAvailabilityWindows] = useState<any[]>([]);

  const [newDay, setNewDay] = useState<string>('TUESDAY');
  const [newStart, setNewStart] = useState<string>('18:00');
  const [newEnd, setNewEnd] = useState<string>('20:00');

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/alumni/me');
      if (res?.data) {
        setMentor(res.data);
        setMaxMentees(res.data.maxConcurrentMentees || 3);
        setMentoringStatus(res.data.mentoringStatus || 'AVAILABLE');
        setAvailabilityWindows(res.data.availabilityWindows || []);
      }
    } catch (err) {
      console.error('Fetch alumni profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveCapacity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);
    setError(null);

    try {
      // 1. Update Capacity & Status
      await api.patch('/alumni/me/capacity', {
        maxConcurrentMentees: Number(maxMentees),
        mentoringStatus,
      });

      // 2. Update Availability Windows
      await api.put('/alumni/me/availability', {
        availabilityWindows,
      });

      setSuccess('Capacity and availability preferences updated successfully!');
      fetchProfile();
    } catch (err: any) {
      setError(err?.message || 'Failed to save capacity settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddWindow = () => {
    setAvailabilityWindows([
      ...availabilityWindows,
      { dayOfWeek: newDay, startTime: newStart, endTime: newEnd, timezone: 'UTC' },
    ]);
  };

  const handleRemoveWindow = (idx: number) => {
    setAvailabilityWindows(availabilityWindows.filter((_, i) => i !== idx));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <Settings className="w-3.5 h-3.5" />
          <span>Workload & Time Protection</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Capacity & Availability Settings
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Alumni time is protected by hard limits. You can pause incoming requests at any time without penalty or friction.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-[#C2F542] shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSaveCapacity} className="space-y-6">
        {/* Capacity Slider Card */}
        <div className="bg-white dark:bg-[#111411] p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-slate-200 dark:border-white/10">
            Concurrent Mentee Capacity
          </h2>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Maximum Concurrent Mentees: <strong className="text-emerald-600 dark:text-[#C2F542] text-sm">{maxMentees}</strong>
              </label>
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                Current Active: {mentor?.currentMenteesCount || 0} mentees
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={maxMentees}
              onChange={(e) => setMaxMentees(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-600 dark:accent-[#C2F542] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-500 mt-1">
              <span>1 Mentee (Light Commitment)</span>
              <span>3 Mentees (Standard)</span>
              <span>5 Mentees (Maximum)</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-white/10">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
              Mentoring Intake Status
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMentoringStatus('AVAILABLE')}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                  mentoringStatus === 'AVAILABLE'
                    ? 'bg-emerald-50 dark:bg-[#C2F542]/10 border-emerald-600 dark:border-[#C2F542] text-emerald-700 dark:text-[#D9FF70] shadow-sm'
                    : 'bg-slate-50 dark:bg-[#090B09] border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-[#C2F542]"></span>
                  Accepting Requests
                </div>
                <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">
                  Visible to students in directory and smart match results.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMentoringStatus('PAUSED')}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                  mentoringStatus === 'PAUSED'
                    ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500 text-amber-900 dark:text-amber-200 shadow-sm'
                    : 'bg-slate-50 dark:bg-[#090B09] border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  Temporarily Paused
                </div>
                <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">
                  Hidden from search. Existing active relationships continue.
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Availability Windows Card */}
        <div className="bg-white dark:bg-[#111411] p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-slate-200 dark:border-white/10">
            Weekly Availability Windows
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Inform students of your preferred mentoring hours to streamline session scheduling.
          </p>

          <div className="space-y-2">
            {availabilityWindows.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-[#090B09] rounded-lg text-center text-xs text-slate-500 dark:text-zinc-500">
                No availability windows configured yet.
              </div>
            ) : (
              availabilityWindows.map((w, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-[#090B09] border border-slate-200 dark:border-white/10 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-emerald-600 dark:text-[#C2F542]" />
                    <span className="font-bold text-slate-800 dark:text-zinc-100">{w.dayOfWeek}</span>
                    <span className="text-slate-500 dark:text-zinc-400 font-medium">
                      {w.startTime} - {w.endTime} ({w.timezone || 'UTC'})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveWindow(idx)}
                    className="text-slate-500 dark:text-zinc-500 hover:text-rose-700 dark:hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Add window row */}
          <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap gap-2 items-center">
            <select
              value={newDay}
              onChange={(e) => setNewDay(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
            >
              <option value="MONDAY">Monday</option>
              <option value="TUESDAY">Tuesday</option>
              <option value="WEDNESDAY">Wednesday</option>
              <option value="THURSDAY">Thursday</option>
              <option value="FRIDAY">Friday</option>
              <option value="SATURDAY">Saturday</option>
              <option value="SUNDAY">Sunday</option>
            </select>

            <input
              type="time"
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15"
            />
            <span className="text-xs text-slate-500 dark:text-zinc-500">to</span>
            <input
              type="time"
              value={newEnd}
              onChange={(e) => setNewEnd(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15"
            />

            <button
              type="button"
              onClick={handleAddWindow}
              className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-zinc-100 rounded-lg text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Window</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black font-semibold rounded-lg text-sm shadow transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Preferences...' : 'Save Capacity & Availability'}</span>
        </button>
      </form>
    </div>
  );
}
