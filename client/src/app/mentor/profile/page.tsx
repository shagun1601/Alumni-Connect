'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Save, CheckCircle, AlertCircle, X, Lock } from 'lucide-react';
import { api } from '@/lib/api';

export default function MentorProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState(5);
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [mentoringTopics, setMentoringTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');

  useEffect(() => {
    api.get('/alumni/me').then((res) => {
      const p = res?.data;
      if (p) {
        setFullName(p.fullName || '');
        setCurrentRole(p.currentRole || '');
        setCurrentCompany(p.currentCompany || '');
        setIndustry(p.industry || '');
        setYearsOfExperience(p.yearsOfExperience || 5);
        setBio(p.bio || '');
        setSkills(p.skills || []);
        setMentoringTopics(p.mentoringTopics || []);
      }
    });
  }, []);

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
      await api.patch('/alumni/me', {
        fullName,
        currentRole,
        currentCompany,
        industry,
        yearsOfExperience: Number(yearsOfExperience),
        bio,
        skills,
        mentoringTopics,
      });
      setSuccess('Mentor profile updated successfully!');
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Professional Identity</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Edit Professional Profile
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Your public mentor profile as viewed by prospective student mentees. Contact information is stripped automatically by backend serializers.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100">
            Professional Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Role</label>
              <input
                type="text"
                required
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Employer</label>
              <input
                type="text"
                required
                value={currentCompany}
                onChange={(e) => setCurrentCompany(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
              <input
                type="text"
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
              <input
                type="number"
                min="0"
                required
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Bio</label>
              <textarea
                rows={3}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100">
            Skills & Mentoring Topics
          </h3>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Technical Skills</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {skills.map((s, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-800 border border-slate-200 text-xs font-medium">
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
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newSkill, setSkills, () => setNewSkill('')); }}}
              />
              <button
                type="button"
                onClick={() => addTag(newSkill, setSkills, () => setNewSkill(''))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mentoring Topics</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {mentoringTopics.map((top, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-purple-50 text-purple-800 border border-purple-200 text-xs font-medium">
                  {top}
                  <button type="button" onClick={() => removeTag(idx, setMentoringTopics)}>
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
                placeholder="Add topic..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newTopic, setMentoringTopics, () => setNewTopic('')); }}}
              />
              <button
                type="button"
                onClick={() => addTag(newTopic, setMentoringTopics, () => setNewTopic(''))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-sm shadow transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
        </button>
      </form>
    </div>
  );
}
