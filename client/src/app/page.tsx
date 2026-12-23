'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  Search,
  Users,
  Plus,
  Compass,
} from 'lucide-react';
import { api } from '@/lib/api';

const CATEGORY_TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'Software', label: 'Software & Tech' },
  { id: 'Data', label: 'Data & AI' },
  { id: 'Finance', label: 'Product & Finance' },
];

export default function HomePage() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<{ totalMentors: number; featuredMentors: any[] } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');

  useEffect(() => {
    api.get('/mentors?limit=12')
      .then((res) => {
        setMetrics({
          totalMentors: res?.pagination?.total || res?.data?.length || 52,
          featuredMentors: res?.data || [],
        });
      })
      .catch(() => {});
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/student/mentors?search=${encodeURIComponent(q)}` : '/student/mentors');
  };

  const allMentors = metrics?.featuredMentors || [];
  const filteredMentors =
    activeCategory === 'ALL'
      ? allMentors.slice(0, 3)
      : allMentors
          .filter((m: any) => {
            const haystack = `${m.industry || ''} ${m.currentRole || ''} ${(m.skills || []).join(' ')}`.toLowerCase();
            if (activeCategory === 'Software') return /software|cloud|system|web|full|backend|frontend/.test(haystack);
            if (activeCategory === 'Data') return /data|ai|ml|machine|analytics|science/.test(haystack);
            if (activeCategory === 'Finance') return /product|finance|quant|strategy|consult|bank/.test(haystack);
            return true;
          })
          .slice(0, 3);

  const visibleMentors = filteredMentors.length > 0 ? filteredMentors : allMentors.slice(0, 3);

  return (
    <div className="flex flex-col pb-20">
      {/* HERO SECTION */}
      <section className="pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#121612] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 text-xs font-medium mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542]" />
            <span>University-Verified Alumni Network &bull; Capacity Protected</span>
          </div>

          {/* Display Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-bold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
            Level up with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-white dark:via-[#D9FF70] dark:to-[#B4EC2E]">
              verified mentors
            </span>
          </h1>

          <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-xl mx-auto mt-5">
            Gain insights from vetted university alumni offering structured career mentorship.
            Explainable matching, strict concurrent limits, and zero contact exposure.
          </p>

          {/* Hero Search Input Pill */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 max-w-md mx-auto flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-[#121512]/90 border border-slate-200 dark:border-white/10 shadow-md dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] focus-within:border-emerald-500 dark:focus-within:border-[#C2F542]/50 transition-colors"
          >
            <div className="pl-3 text-slate-400 dark:text-zinc-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, roles, or industry..."
              className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none py-2 px-1"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-[#C2F542] dark:hover:bg-[#D5FF68] dark:text-black font-semibold text-xs sm:text-sm shadow-sm dark:shadow-lime-glow transition-all cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Quick Role Action Links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <Link
              href="/register/student"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 font-medium shadow-sm dark:shadow-none transition-colors"
            >
              <span>Student Registration</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542]" />
            </Link>
            <Link
              href="/register/alumni"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 font-medium shadow-sm dark:shadow-none transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542]" />
              <span>Alumni Verification Portal</span>
            </Link>
          </div>
        </div>
      </section>

      {/* BENTO SHOWCASE GRID */}
      <section className="py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Bento Column */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              {/* Top 2 Stat Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-6 flex flex-col justify-between min-h-[168px] shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-white/20 transition-colors">
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight text-emerald-600 dark:text-[#C2F542]">
                      {metrics?.totalMentors || 52}+
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-zinc-400 mt-1">Verified Mentors</div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mt-4">
                    Institutional alumni vetted by Alumni Relations ready to guide your career.
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-6 flex flex-col justify-between min-h-[168px] shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-white/20 transition-colors">
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight text-emerald-600 dark:text-[#C2F542]">
                      100%
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-zinc-400 mt-1">Privacy Protected</div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mt-4">
                    Zero email or phone exposure enforced across every student-facing API endpoint.
                  </p>
                </div>
              </div>

              {/* Wide Editorial Typography Card */}
              <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-6 sm:p-8 flex-1 flex flex-col justify-between shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-[#C2F542]/30 transition-colors">
                <div className="text-2xl sm:text-3xl font-bold uppercase tracking-tight leading-tight text-slate-900 dark:text-white">
                  <span className="inline-flex items-center gap-2 flex-wrap">
                    <span>UNLOCK</span>
                    <span className="inline-flex items-center -space-x-2 align-middle mx-1">
                      <span className="w-7 h-7 rounded-full bg-slate-800 dark:bg-zinc-700 border-2 border-white dark:border-[#111411] text-[10px] font-semibold text-white flex items-center justify-center">
                        RM
                      </span>
                      <span className="w-7 h-7 rounded-full bg-slate-700 dark:bg-zinc-600 border-2 border-white dark:border-[#111411] text-[10px] font-semibold text-white flex items-center justify-center">
                        AE
                      </span>
                      <span className="w-7 h-7 rounded-full bg-slate-600 dark:bg-zinc-500 border-2 border-white dark:border-[#111411] text-[10px] font-semibold text-white flex items-center justify-center">
                        DK
                      </span>
                      <span className="w-7 h-7 rounded-full bg-emerald-600 dark:bg-[#C2F542] border-2 border-white dark:border-[#111411] text-white dark:text-black flex items-center justify-center">
                        <Plus className="w-3.5 h-3.5" />
                      </span>
                    </span>
                    <span>YOUR</span>
                  </span>
                  <div className="mt-1 flex items-center gap-3 flex-wrap">
                    <Link
                      href="/register/student"
                      className="inline-flex items-center justify-center w-14 h-7 rounded-full border border-slate-300 dark:border-white/25 hover:border-emerald-600 dark:hover:border-[#C2F542] hover:bg-emerald-50 dark:hover:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] transition-colors"
                      aria-label="Start mentorship registration"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <span>CAREER</span>
                  </div>
                  <div className="mt-1">POTENTIAL WITH US!</div>
                </div>
              </div>
            </div>

            {/* Right Spotlight Card */}
            <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-[#2B302B] dark:via-[#171B17] dark:to-[#0D100D] border border-slate-800 dark:border-white/10 p-7 sm:p-9 relative overflow-hidden flex flex-col justify-between min-h-[340px] shadow-md dark:shadow-none">
              <div
                aria-hidden="true"
                className="absolute -right-12 -bottom-12 w-72 h-72 rounded-full bg-gradient-to-tr from-emerald-500/20 dark:from-[#C2F542]/15 via-white/5 to-transparent blur-2xl pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute right-8 bottom-8 w-44 h-44 rounded-2xl border border-white/15 bg-black/30 backdrop-blur-sm flex-col items-center justify-center p-4 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 dark:from-zinc-400 dark:to-zinc-700 border-2 border-emerald-400/70 dark:border-[#C2F542]/60 flex items-center justify-center text-white dark:text-black font-bold text-xl mb-3 shadow-lg">
                  5F
                </div>
                <div className="text-[11px] font-semibold text-white">Explainable Match Engine</div>
                <div className="text-[10px] text-slate-300 dark:text-zinc-400 mt-1">Goals &bull; Skills &bull; Industry &bull; Role &bull; Slots</div>
              </div>

              <div className="relative z-10 max-w-xs">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.12]">
                  Book your first structured session
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 dark:text-zinc-300 mt-4 leading-relaxed">
                  Discover ranked alumni matches, submit capacity-safe requests, schedule UTC-normalized sessions, and track your goals in one place.
                </p>
              </div>

              <div className="relative z-10 pt-8">
                <Link
                  href="/student/mentors"
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 dark:bg-black/60 dark:hover:bg-[#C2F542] text-white dark:hover:text-black border border-emerald-500/40 dark:border-white/20 dark:hover:border-[#C2F542] text-xs font-semibold transition-all"
                >
                  <span>Explore Mentors</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENTORS SHOWCASE SECTION */}
      <section className="pt-14 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Mentors
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">
                Vetted alumni from leading engineering, AI, and finance organizations.
              </p>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {CATEGORY_TABS.map((tab, idx) => {
                const active = activeCategory === tab.id;
                return (
                  <React.Fragment key={tab.id}>
                    {idx > 0 && <span className="text-slate-300 dark:text-zinc-700 hidden sm:inline">&mdash;</span>}
                    <button
                      type="button"
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white dark:bg-[#C2F542] dark:text-black font-semibold'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/5'
                      }`}
                    >
                      {tab.label}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* 3-Column Editorial Mentor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visibleMentors.length > 0 ? (
              visibleMentors.map((mentor: any, index: number) => {
                const initials = (mentor.fullName || 'AM')
                  .split(' ')
                  .map((p: string) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <Link
                    key={mentor.id}
                    href={`/student/mentors/${mentor.id}`}
                    className="group relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-gradient-to-b dark:from-[#252A25] dark:via-[#151815] dark:to-[#0B0D0B] min-h-[340px] p-5 flex flex-col justify-between hover:border-emerald-500 dark:hover:border-[#C2F542]/60 transition-all shadow-sm hover:shadow-md dark:shadow-lg"
                  >
                    <div
                      aria-hidden="true"
                      className="hidden dark:block absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.12),transparent_62%)] pointer-events-none"
                    />

                    {/* Top Pills */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-black/55 backdrop-blur-md border border-slate-200 dark:border-white/15 text-[11px] font-medium text-slate-700 dark:text-zinc-200 truncate max-w-[70%]">
                        {mentor.currentRole || 'Alumni Mentor'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-black/55 backdrop-blur-md border border-emerald-200 dark:border-white/15 text-[11px] font-semibold text-emerald-800 dark:text-white shrink-0">
                        <span>{mentor.availableCapacity ?? 0} slots</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#C2F542]" />
                      </span>
                    </div>

                    {/* Center Editorial Monogram */}
                    <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6">
                      <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-gradient-to-b dark:from-zinc-400/25 dark:to-zinc-800/60 border border-slate-200 dark:border-white/15 flex items-center justify-center text-3xl font-bold tracking-tight text-slate-700 dark:text-zinc-200 group-hover:scale-105 group-hover:border-emerald-400 dark:group-hover:border-[#C2F542]/50 transition-all shadow-inner">
                        {initials}
                      </div>
                      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                        {(mentor.skills || []).slice(0, 3).map((s: string) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 text-[10px] text-slate-700 dark:text-zinc-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Name + Arrow CTA */}
                    <div className="relative z-10 flex items-end justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-[#C2F542] transition-colors">
                          {mentor.fullName}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                          {mentor.yearsOfExperience || index + 5} yrs exp &bull; {mentor.currentCompany || 'Verified Alumni'}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-emerald-600 text-white dark:bg-[#C2F542] dark:text-black flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-sm dark:shadow-lime-glow">
                        <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              [1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] min-h-[340px] p-5 animate-pulse flex flex-col justify-between"
                >
                  <div className="flex justify-between">
                    <div className="h-6 w-28 rounded-full bg-slate-200 dark:bg-white/10" />
                    <div className="h-6 w-14 rounded-full bg-slate-200 dark:bg-white/10" />
                  </div>
                  <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-white/5 mx-auto" />
                  <div className="h-10 w-full rounded-xl bg-slate-100 dark:bg-white/5" />
                </div>
              ))
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <Link
              href="/student/mentors"
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-[#C2F542] hover:text-emerald-700 dark:hover:text-[#D9FF70] transition-colors"
            >
              <Compass className="w-4 h-4" />
              <span>Browse full verified directory ({metrics?.totalMentors || 52}+ mentors)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CORE ENGINEERING GUARANTEES */}
      <section className="pt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-white/20 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] flex items-center justify-center mb-3">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Zero Contact Leakage</h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Centralized DTO serialization strips alumni emails and phone numbers from all student responses.
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-white/20 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] flex items-center justify-center mb-3">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Atomic Capacity</h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Conditional MongoDB atomic operations prevent concurrent acceptance race conditions.
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-white/20 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] flex items-center justify-center mb-3">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Explainable Ranking</h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Weighted 5-factor scoring explains why each mentor fits your career goals and skills.
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#111411]/95 border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none hover:border-emerald-300 dark:hover:border-white/20 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] flex items-center justify-center mb-3">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Officer Governance</h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Role-separated institutional verification, engagement health monitoring, and audit logs.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
