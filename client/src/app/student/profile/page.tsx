'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { User, CheckCircle, AlertCircle, Save, X } from 'lucide-react';
import { api } from '@/lib/api';

export default function StudentProfilePage() {
  const { user, profile, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [degree, setDegree] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [currentSemester, setCurrentSemester] = useState(6);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [targetIndustries, setTargetIndustries] = useState<string[]>([]);
  const [newIndustry, setNewIndustry] = useState('');
  const [targetJobRoles, setTargetJobRoles] = useState<string[]>([]);
  const [newRole, setNewRole] = useState('');
  const [preferredMentoringTopics, setPreferredMentoringTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');

  useEffect(() => {
    if (profile) {
      setDegree(profile.degree || '');
      setDepartment(profile.department || '');
      setAcademicYear(profile.academicYear || '');
      setCurrentSemester(profile.currentSemester || 6);
      setSkills(profile.skills || []);
      setTargetIndustries(profile.targetIndustries || []);
      setTargetJobRoles(profile.targetJobRoles || []);
      setPreferredMentoringTopics(profile.preferredMentoringTopics || []);
    }
  }, [profile]);

  const addTag = (val: string, setFn: React.Dispatch<React.SetStateAction<string[]>>, clearFn: () => void) => {
    if (val.trim()) {
      setFn((prev) => [...prev, val.trim()]);
      clearFn();
    }
  };

  const removeTag = (idx: number, setFn: React.Dispatch<React.SetStateAction<string[]>>) => {
    setFn((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    try {
      await api.put('/students/me/profile', {
        degree,
        department,
        academicYear,
        currentSemester: Number(currentSemester),
        skills,
        targetIndustries,
        targetJobRoles,
        preferredMentoringTopics,
      });
      await refreshUser();
      setSuccess('Career profile updated successfully! Matches will now be recalculated.');
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Student Career Profile
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Keep your academic standing, technical skills, and target industries updated to receive the most accurate mentor recommendations.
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

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#111411] p-8 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200 dark:border-white/10">
            Academic Background
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Degree</label>
              <input
                type="text"
                required
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Department</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Academic Year</label>
              <input
                type="text"
                required
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Current Semester</label>
              <input
                type="number"
                min="1"
                max="12"
                required
                value={currentSemester}
                onChange={(e) => setCurrentSemester(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200 dark:border-white/10">
            Target Industries & Desired Roles
          </h3>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Target Industries</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {targetIndustries.map((ind, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25 text-xs font-medium">
                  {ind}
                  <button type="button" onClick={() => removeTag(idx, setTargetIndustries)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newIndustry}
                onChange={(e) => setNewIndustry(e.target.value)}
                placeholder="Add target industry..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newIndustry, setTargetIndustries, () => setNewIndustry('')); }}}
              />
              <button
                type="button"
                onClick={() => addTag(newIndustry, setTargetIndustries, () => setNewIndustry(''))}
                className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Target Job Roles</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {targetJobRoles.map((role, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-50 dark:bg-sky-500/10 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-sky-500/25 text-xs font-medium">
                  {role}
                  <button type="button" onClick={() => removeTag(idx, setTargetJobRoles)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Add target role..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newRole, setTargetJobRoles, () => setNewRole('')); }}}
              />
              <button
                type="button"
                onClick={() => addTag(newRole, setTargetJobRoles, () => setNewRole(''))}
                className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200 dark:border-white/10">
            Skills & Preferred Mentoring Topics
          </h3>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Technical Skills</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {skills.map((s, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-white/10 text-xs font-medium">
                  {s}
                  <button type="button" onClick={() => removeTag(idx, setSkills)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add skill..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newSkill, setSkills, () => setNewSkill('')); }}}
              />
              <button
                type="button"
                onClick={() => addTag(newSkill, setSkills, () => setNewSkill(''))}
                className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Preferred Mentoring Topics</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {preferredMentoringTopics.map((top, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-purple-50 dark:bg-purple-500/10 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-500/25 text-xs font-medium">
                  {top}
                  <button type="button" onClick={() => removeTag(idx, setPreferredMentoringTopics)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Add mentoring topic..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newTopic, setPreferredMentoringTopics, () => setNewTopic('')); }}}
              />
              <button
                type="button"
                onClick={() => addTag(newTopic, setPreferredMentoringTopics, () => setNewTopic(''))}
                className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black font-semibold rounded-lg text-sm shadow transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? 'Saving Profile...' : 'Save Career Profile'}</span>
        </button>
      </form>
    </div>
  );
}
