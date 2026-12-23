'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'STUDENT') {
        router.push('/student/dashboard');
      } else if (user.role === 'ALUMNI_MENTOR') {
        router.push('/mentor/dashboard');
      } else if (user.role === 'ALUMNI_OFFICER' || user.role === 'ADMIN' || user.role === 'PLACEMENT_OFFICER') {
        router.push('/officer/dashboard');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-7 bg-white dark:bg-[#111411]/95 p-8 rounded-2xl shadow-lg dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)] border border-slate-200 dark:border-white/10 backdrop-blur-md">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-600 dark:bg-[#171C17] border border-emerald-700/20 dark:border-white/10 flex items-center justify-center mb-4 shadow-sm">
            <svg className="w-6 h-6 text-white dark:text-[#C2F542]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12L4 5.5V18.5L12 12ZM12 12L20 5.5V18.5L12 12Z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Sign in to AlumniConnect</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5">
            Access your university student, mentor, or officer workspace
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              Institutional Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-zinc-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl bg-white dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-zinc-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl bg-white dark:bg-[#090B09] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 dark:focus:border-[#C2F542] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-[#C2F542] dark:hover:bg-[#D5FF68] dark:text-black font-semibold rounded-xl text-sm shadow-sm dark:shadow-lime-glow transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 dark:text-zinc-500 pt-4 border-t border-slate-100 dark:border-white/10 space-y-1.5">
          <p>
            Need a student account?{' '}
            <Link href="/register/student" className="text-emerald-600 dark:text-[#C2F542] font-medium hover:underline">
              Register as Student
            </Link>
          </p>
          <p>
            Alumni wishing to mentor?{' '}
            <Link href="/register/alumni" className="text-emerald-600 dark:text-[#C2F542] font-medium hover:underline">
              Submit Alumni Verification
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
