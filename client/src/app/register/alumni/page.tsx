'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, ArrowRight, AlertCircle, X, Info } from 'lucide-react';
import { api } from '@/lib/api';

export default function AlumniRegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    institutionalId: '',
    degree: 'B.S. Computer Science',
    department: 'Computer Science & Engineering',
    graduationYear: 2018,
    currentRole: '',
    currentCompany: '',
    industry: 'Software Technology',
    yearsOfExperience: 6,
    bio: '',
    maxConcurrentMentees: 3,
    linkedinUrl: '',
  });

  const [skills, setSkills] = useState<string[]>(['TypeScript', 'Distributed Systems', 'System Design']);
  const [newSkill, setNewSkill] = useState('');

  const [mentoringTopics, setMentoringTopics] = useState<string[]>([
    'System Design Preparation',
    'Career Progression in Tech',
  ]);
  const [newTopic, setNewTopic] = useState('');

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
    setError(null);
    setLoading(true);

    try {
      const payload = {
        ...formData,
        graduationYear: Number(formData.graduationYear),
        yearsOfExperience: Number(formData.yearsOfExperience),
        maxConcurrentMentees: Number(formData.maxConcurrentMentees),
        skills,
        mentoringTopics,
      };

      const res = await api.post('/auth/register-alumni', payload);
      if (res?.data?.token) {
        localStorage.setItem('auth_token', res.data.token);
      }
      await refreshUser();
      router.push('/mentor/verification-status');
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-3xl mx-auto bg-white dark:bg-[#111411]/95 p-8 rounded-2xl shadow-lg dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)] border border-slate-200 dark:border-white/10">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 rounded-xl bg-slate-900 dark:bg-[#171C17] border border-slate-700 dark:border-white/10 flex items-center justify-center text-emerald-600 dark:text-[#C2F542] mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Alumni Mentor Registration & Verification</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Join the verified university mentor directory. Your contact details remain strictly private.
          </p>
        </div>

        {/* Privacy Assurance Notice */}
        <div className="mb-6 p-3.5 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl flex items-start gap-3 text-xs text-slate-800 dark:text-zinc-200">
          <Info className="w-5 h-5 text-emerald-600 dark:text-[#C2F542] shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold text-emerald-600 dark:text-[#C2F542]">Strict Privacy Protection Guarantee</strong>
            <span>
              Students will never receive your email address or phone number through any API response or search view. All communications happen securely in-platform within authorized relationships.
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Institutional Verification Details */}
          <div>
            <h3 className="text-xs font-bold text-emerald-600 dark:text-[#C2F542] uppercase tracking-wider mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
              1. Institutional Identity & Verification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Jessica Taylor"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                  Institutional ID / University Roll No.
                </label>
                <input
                  type="text"
                  required
                  value={formData.institutionalId}
                  onChange={(e) => setFormData({ ...formData, institutionalId: e.target.value })}
                  placeholder="e.g. ALUM-2018-4091"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Graduation Year</label>
                <input
                  type="number"
                  min="1960"
                  max="2026"
                  required
                  value={formData.graduationYear}
                  onChange={(e) => setFormData({ ...formData, graduationYear: parseInt(e.target.value, 10) })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Degree Earned</label>
                <input
                  type="text"
                  required
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Department</label>
                <input
                  type="text"
                  required
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Private Email (Account Login)</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="jessica.taylor@alumni.edu"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Private Phone (Optional)</label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="+1-555-0100"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Professional Profile */}
          <div>
            <h3 className="text-xs font-bold text-emerald-600 dark:text-[#C2F542] uppercase tracking-wider mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
              2. Professional Profile & Experience
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Current Job Title</label>
                <input
                  type="text"
                  required
                  value={formData.currentRole}
                  onChange={(e) => setFormData({ ...formData, currentRole: e.target.value })}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Current Employer</label>
                <input
                  type="text"
                  required
                  value={formData.currentCompany}
                  onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                  placeholder="e.g. Google, Stripe, Microsoft"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Industry</label>
                <input
                  type="text"
                  required
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Years of Experience</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  required
                  value={formData.yearsOfExperience}
                  onChange={(e) => setFormData({ ...formData, yearsOfExperience: parseInt(e.target.value, 10) })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Professional Bio</label>
                <textarea
                  rows={3}
                  required
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Summarize your career journey and what students can learn from you..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Capacity & Mentoring Topics */}
          <div>
            <h3 className="text-xs font-bold text-emerald-600 dark:text-[#C2F542] uppercase tracking-wider mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
              3. Capacity & Mentoring Topics
            </h3>

            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Max Concurrent Mentees (Strictly Enforced)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.maxConcurrentMentees}
                  onChange={(e) => setFormData({ ...formData, maxConcurrentMentees: parseInt(e.target.value, 10) })}
                  className="w-full accent-emerald-600 dark:accent-[#C2F542]"
                />
                <span className="font-bold text-white dark:text-black text-xs px-3 py-1 bg-emerald-600 dark:bg-[#C2F542] rounded-lg shrink-0">
                  {formData.maxConcurrentMentees} mentees max
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-1.5">
                You will never receive more active mentees than this limit. You can pause or adjust anytime.
              </p>
            </div>

            {/* Skills */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Skills You Can Mentor On</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {skills.map((s, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/15 text-xs font-medium">
                    {s}
                    <button type="button" onClick={() => removeTag(idx, setSkills)}>
                      <X className="w-3.5 h-3.5 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g. Distributed Systems, Kubernetes, React"
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newSkill, setSkills, () => setNewSkill('')); }}}
                />
                <button
                  type="button"
                  onClick={() => addTag(newSkill, setSkills, () => setNewSkill(''))}
                  className="px-3.5 py-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Mentoring Topics */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Mentoring Topics</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {mentoringTopics.map((top, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/30 text-xs font-medium">
                    {top}
                    <button type="button" onClick={() => removeTag(idx, setMentoringTopics)}>
                      <X className="w-3.5 h-3.5 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="e.g. System Design Preparation, FAANG Interview Coaching"
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newTopic, setMentoringTopics, () => setNewTopic('')); }}}
                />
                <button
                  type="button"
                  onClick={() => addTag(newTopic, setMentoringTopics, () => setNewTopic(''))}
                  className="px-3.5 py-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black font-semibold rounded-xl text-sm shadow-sm dark:shadow-lime-glow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Submitting Verification Request...' : 'Submit Alumni Profile for Verification'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
