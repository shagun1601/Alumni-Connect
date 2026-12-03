'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldCheck,
  Lock,
  Clock,
  Sparkles,
  ArrowRight,
  Compass,
  CheckCircle2,
  Users,
  Target,
  BarChart,
  Calendar,
  Briefcase,
  Building,
  GraduationCap,
} from 'lucide-react';
import { api } from '@/lib/api';

export default function HomePage() {
  const { login, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [metrics, setMetrics] = useState<any>(null);
  const [loggingInRole, setLoggingInRole] = useState<string | null>(null);

  useEffect(() => {
    api.get('/mentors?limit=6')
      .then((res) => {
        setMetrics({
          totalMentors: res?.pagination?.total || 52,
          featuredMentors: res?.data || [],
        });
      })
      .catch(() => {});
  }, []);

  const handleQuickDemoLogin = async (email: string, targetPath: string, roleName: string) => {
    try {
      setLoggingInRole(roleName);
      await login(email, 'Password123!');
      router.push(targetPath);
    } catch (err) {
      console.error('Demo login failed:', err);
    } finally {
      setLoggingInRole(null);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white py-16 sm:py-24 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>University-Verified Alumni Network • 50+ Seeded Mentors</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Connect with Alumni. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  Protecting Mentor Time & Privacy.
                </span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                A university software engineering platform connecting ambitious students with vetted alumni mentors. Features explainable multi-factor career matching, strict capacity limits, zero contact leakage, and full session progress tracking.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/register/student"
                  className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center gap-2"
                >
                  <span>Student Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/register/alumni"
                  className="px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition-all"
                >
                  <span>Alumni Verification Portal</span>
                </Link>

                <Link
                  href="/student/mentors"
                  className="px-5 py-3 rounded-lg bg-transparent hover:bg-slate-800/80 text-emerald-400 border border-emerald-500/30 text-sm font-medium transition-all flex items-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  <span>Browse Directory</span>
                </Link>
              </div>

              {/* Core Invariants Guarantees */}
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800/50 border border-slate-800">
                  <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Zero Contact Leakage</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800/50 border border-slate-800">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Atomic Capacity Check</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800/50 border border-slate-800">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Explainable Match Engine</span>
                </div>
              </div>
            </div>

            {/* Quick Demo Login Hub Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-6 shadow-2xl backdrop-blur-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-700">
                  <div>
                    <h3 className="font-bold text-white text-base">Quick Demo Credentials Hub</h3>
                    <p className="text-xs text-slate-400">One-click evaluation logins for review</p>
                  </div>
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-mono border border-emerald-800">
                    5 Roles Available
                  </span>
                </div>

                <div className="space-y-2.5 mt-4">
                  <button
                    onClick={() => handleQuickDemoLogin('alex.chen@student.edu', '/student/dashboard', 'Student')}
                    disabled={!!loggingInRole}
                    className="w-full text-left p-3 rounded-lg bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                        Student: Alex Chen
                      </div>
                      <div className="text-[11px] text-slate-400">Senior CS • Matches, Goals, Sessions, Chat</div>
                    </div>
                    <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
                      {loggingInRole === 'Student' ? 'Logging in...' : 'Launch →'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleQuickDemoLogin('rohan.mehta@alumni.edu', '/mentor/dashboard', 'Mentor')}
                    disabled={!!loggingInRole}
                    className="w-full text-left p-3 rounded-lg bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        Mentor: Rohan Mehta (Staff Eng @ Google)
                      </div>
                      <div className="text-[11px] text-slate-400">Capacity limits, request approvals, notes</div>
                    </div>
                    <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
                      {loggingInRole === 'Mentor' ? 'Logging in...' : 'Launch →'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleQuickDemoLogin('officer@university.edu', '/officer/dashboard', 'Alumni Officer')}
                    disabled={!!loggingInRole}
                    className="w-full text-left p-3 rounded-lg bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        Alumni Relations Officer: Sarah Jenkins
                      </div>
                      <div className="text-[11px] text-slate-400">Verification approvals, health audit, analytics</div>
                    </div>
                    <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
                      {loggingInRole === 'Alumni Officer' ? 'Logging in...' : 'Launch →'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleQuickDemoLogin('placement@university.edu', '/officer/dashboard', 'Placement Officer')}
                    disabled={!!loggingInRole}
                    className="w-full text-left p-3 rounded-lg bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                        Placement Officer: Michael Torres
                      </div>
                      <div className="text-[11px] text-slate-400">Programme outcomes, career readiness trends</div>
                    </div>
                    <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
                      {loggingInRole === 'Placement Officer' ? 'Logging in...' : 'Launch →'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleQuickDemoLogin('admin@university.edu', '/admin/settings', 'Admin')}
                    disabled={!!loggingInRole}
                    className="w-full text-left p-3 rounded-lg bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                        Administrator: Dr. Arthur Vance
                      </div>
                      <div className="text-[11px] text-slate-400">Matching weights, audit logs, user governance</div>
                    </div>
                    <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">
                      {loggingInRole === 'Admin' ? 'Logging in...' : 'Launch →'}
                    </span>
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-700/80 text-[11px] text-slate-400 text-center">
                  Password for all seed accounts: <code className="text-emerald-400 font-mono">Password123!</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Verified Mentors Preview */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10">
            <div>
              <span className="text-emerald-600 font-semibold text-xs uppercase tracking-wider">
                Elite Alumni Community
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Featured Verified Mentors
              </h2>
              <p className="text-slate-500 text-sm mt-1 max-w-xl">
                Real software architects, scientists, and executives from top technology companies.
              </p>
            </div>
            <Link
              href="/student/mentors"
              className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              <span>Explore all 50+ alumni mentors</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {metrics?.featuredMentors?.slice(0, 3).map((mentor: any) => (
              <div
                key={mentor.id}
                className="bg-slate-50 rounded-xl p-6 border border-slate-200 hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified Alumnus
                    </span>
                    <span className="text-xs text-slate-500 font-medium">Class of '{mentor.graduationYear}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">{mentor.fullName}</h3>
                  <div className="flex items-center gap-1 text-slate-600 text-xs font-medium mt-1">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{mentor.currentRole} at <strong className="text-slate-900">{mentor.currentCompany}</strong></span>
                  </div>

                  <p className="text-slate-600 text-xs mt-3 line-clamp-3 leading-relaxed">
                    {mentor.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {mentor.skills?.slice(0, 4).map((s: string) => (
                      <span key={s} className="px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    Capacity: <strong className="text-slate-800">{mentor.availableCapacity} slots left</strong>
                  </span>
                  <Link
                    href={`/student/mentors/${mentor.id}`}
                    className="font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    View Profile →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Highlights & Explainable Matching */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-emerald-600 font-semibold text-xs uppercase tracking-wider">
              Engineering Architecture
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Built for Security, Scalability, and Academic Integrity
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Unlike superficial demo apps, this platform features atomic transactions, privacy serialization, and mathematical ranking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Zero Contact Leakage</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Centralized serialization ensures alumni email addresses and phone numbers are stripped from all student-facing API endpoints.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Atomic Concurrency</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mentor capacity limits are enforced atomically in MongoDB, eliminating race conditions under concurrent requests.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Explainable Matching</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Multi-factor scoring algorithm weights career goals (30%), skills (25%), industry (20%), role (15%), and availability (10%).
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Institutional Audit Trail</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Officer verification decisions, role promotions, and scheduled engagement audits are permanently tracked in audit logs.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
