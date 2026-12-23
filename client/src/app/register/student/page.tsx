'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { GraduationCap, ArrowRight, AlertCircle, Plus, X } from 'lucide-react';
import { api } from '@/lib/api';

export default function StudentRegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    degree: 'B.S. Computer Science',
    department: 'Computer Science & Engineering',
    academicYear: 'Junior (3rd Year)',
    currentSemester: 5,
    preferredMentoringFormat: 'REMOTE',
  });

  const [skills, setSkills] = useState<string[]>(['TypeScript', 'React', 'Python']);
  const [newSkill, setNewSkill] = useState('');

  const [targetIndustries, setTargetIndustries] = useState<string[]>(['Software Technology', 'Cloud Computing']);
  const [newIndustry, setNewIndustry] = useState('');

  const [targetJobRoles, setTargetJobRoles] = useState<string[]>(['Full-Stack Software Engineer', 'Cloud Developer']);
  const [newRole, setNewRole] = useState('');

  const [careerGoals, setCareerGoals] = useState<string[]>([
    'Land a summer software engineering internship at a top tech company',
    'Learn system design and microservices patterns',
  ]);
  const [newGoal, setNewGoal] = useState('');

  const [preferredMentoringTopics, setPreferredMentoringTopics] = useState<string[]>([
    'System Design Preparation',
    'Resume & Portfolio Review',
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
        currentSemester: Number(formData.currentSemester),
        skills,
        targetIndustries,
        targetJobRoles,
        careerGoals,
        preferredMentoringTopics,
      };

      const res = await api.post('/auth/register-student', payload);
      if (res?.data?.token) {
        localStorage.setItem('auth_token', res.data.token);
      }
      await refreshUser();
      router.push('/student/dashboard');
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
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Student Mentorship Registration</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Complete your career profile to get ranked mentor recommendations
          </p>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Account Details */}
          <div>
            <h3 className="text-xs font-bold text-emerald-600 dark:text-[#C2F542] uppercase tracking-wider mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
              1. Account Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Alex Chen"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">University Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alex.chen@student.edu"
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
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Phone Number (Optional)</label>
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

          {/* Section 2: Academic Program */}
          <div>
            <h3 className="text-xs font-bold text-emerald-600 dark:text-[#C2F542] uppercase tracking-wider mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
              2. Academic Standing
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Degree Program</label>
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
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Academic Year</label>
                <input
                  type="text"
                  required
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Current Semester (1-12)</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  required
                  value={formData.currentSemester}
                  onChange={(e) => setFormData({ ...formData, currentSemester: parseInt(e.target.value, 10) })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Career Goals & Matching Factors */}
          <div>
            <h3 className="text-xs font-bold text-emerald-600 dark:text-[#C2F542] uppercase tracking-wider mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
              3. Career Goals & Skills (For Matching Algorithm)
            </h3>

            {/* Target Industries */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Target Industries</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {targetIndustries.map((ind, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/30 text-xs font-medium">
                    {ind}
                    <button type="button" onClick={() => removeTag(idx, setTargetIndustries)}>
                      <X className="w-3.5 h-3.5 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value)}
                  placeholder="Add target industry (e.g. Artificial Intelligence, FinTech)"
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newIndustry, setTargetIndustries, () => setNewIndustry('')); }}}
                />
                <button
                  type="button"
                  onClick={() => addTag(newIndustry, setTargetIndustries, () => setNewIndustry(''))}
                  className="px-3.5 py-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Target Job Roles */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Desired Job Roles</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {targetJobRoles.map((role, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/15 text-xs font-medium">
                    {role}
                    <button type="button" onClick={() => removeTag(idx, setTargetJobRoles)}>
                      <X className="w-3.5 h-3.5 hover:text-slate-900 dark:hover:text-white" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Add desired role (e.g. Backend Engineer, Data Scientist)"
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newRole, setTargetJobRoles, () => setNewRole('')); }}}
                />
                <button
                  type="button"
                  onClick={() => addTag(newRole, setTargetJobRoles, () => setNewRole(''))}
                  className="px-3.5 py-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Technical Skills */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Technical Skills & Technologies</label>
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
                  placeholder="Add skill (e.g. Python, Docker, React, AWS)"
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

            {/* Preferred Topics */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">Preferred Mentoring Topics</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {preferredMentoringTopics.map((top, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/30 text-xs font-medium">
                    {top}
                    <button type="button" onClick={() => removeTag(idx, setPreferredMentoringTopics)}>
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
                  placeholder="e.g. System Design Preparation, Interview Strategy, Grad School"
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542]"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(newTopic, setPreferredMentoringTopics, () => setNewTopic('')); }}}
                />
                <button
                  type="button"
                  onClick={() => addTag(newTopic, setPreferredMentoringTopics, () => setNewTopic(''))}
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
            <span>{loading ? 'Creating Student Profile...' : 'Complete Registration & Enter Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 dark:text-zinc-500 mt-6">
          Already registered?{' '}
          <Link href="/login" className="text-emerald-600 dark:text-[#C2F542] font-medium hover:underline">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}
