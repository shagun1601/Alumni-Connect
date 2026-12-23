'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Compass,
  Sparkles,
  Calendar,
  Clock,
  Target,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  Briefcase,
  AlertTriangle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Mentorship, MentorshipRequest, MatchRecommendation } from '@/types';

export default function StudentDashboardPage() {
  const { user, profile } = useAuth();
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [recommendations, setRecommendations] = useState<MatchRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    Promise.all([
      api.get('/mentorships?status=ACTIVE').catch(() => ({ data: [] })),
      api.get('/requests?status=PENDING').catch(() => ({ data: [] })),
      api.get('/matching/recommendations').catch(() => ({ data: [] })),
    ]).then(([mentorshipsRes, requestsRes, matchRes]) => {
      setMentorships(mentorshipsRes?.data || []);
      setRequests(requestsRes?.data || []);
      setRecommendations((matchRes?.data || []).slice(0, 3));
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-slate-900 dark:from-[#1A1F1A] via-slate-800 dark:via-[#111411] to-slate-900 dark:to-[#0B0D0B] rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-slate-700 dark:border-white/10">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-3">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Student Career Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.fullName || 'Student'}!
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-xs sm:text-sm mt-1">
            {profile?.degree || 'Computer Science'} &bull; {profile?.department || 'Engineering'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/student/matches"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm dark:shadow-lime-glow transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>View Smart Matches</span>
          </Link>
          <Link
            href="/student/mentors"
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-medium transition-colors"
          >
            Browse Directory
          </Link>
        </div>
      </div>

      {/* Metrics & Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#111411]/95 p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex items-center justify-between hover:border-slate-300 dark:hover:border-white/20 transition-colors">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
              Active Mentorships
            </span>
            <span className="text-3xl font-bold text-emerald-600 dark:text-[#C2F542] mt-1 block">
              {mentorships.length}
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/20 text-emerald-600 dark:text-[#C2F542] flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex items-center justify-between hover:border-slate-300 dark:hover:border-white/20 transition-colors">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
              Pending Requests
            </span>
            <span className="text-3xl font-bold text-slate-900 dark:text-white mt-1 block">
              {requests.length}
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111411]/95 p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex items-center justify-between hover:border-slate-300 dark:hover:border-white/20 transition-colors">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
              Career Profile Status
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] mt-2 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5" /> Profile Active
            </span>
          </div>
          <Link
            href="/student/profile"
            className="text-xs font-semibold text-slate-900 dark:text-white hover:text-white dark:hover:text-black hover:bg-emerald-600 dark:hover:bg-[#C2F542] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/15 transition-colors"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Active Mentorships Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Your Active Mentorships</span>
          </h2>
        </div>

        {mentorships.length === 0 ? (
          <div className="bg-white dark:bg-[#111411]/95 rounded-2xl p-10 border border-slate-200 dark:border-white/10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-emerald-600 dark:text-[#C2F542] mx-auto flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">No active mentorship yet</h3>
            <p className="text-slate-500 dark:text-zinc-400 text-xs max-w-md mx-auto">
              Discover verified alumni in your target industry and request a mentorship to start scheduling sessions and tracking goals.
            </p>
            <Link
              href="/student/matches"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black text-xs font-semibold hover:bg-emerald-500 dark:hover:bg-[#D5FF68] shadow-sm dark:shadow-lime-glow transition-all"
            >
              <span>Explore Recommended Matches</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {mentorships.map((m) => {
              const mentor = m.mentorProfileId;
              return (
                <div key={m._id} className="bg-white dark:bg-[#111411]/95 rounded-2xl p-6 border border-slate-200 dark:border-white/10 flex flex-col justify-between hover:border-slate-300 dark:hover:border-white/20 transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] text-[11px] font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Active Mentorship
                      </span>
                      <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                        Health: <strong className="text-emerald-600 dark:text-[#C2F542]">{m.engagementHealth}</strong>
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">{mentor?.fullName || 'Verified Alumnus'}</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-0.5">
                      {mentor?.currentRole} at <strong className="text-slate-800 dark:text-zinc-200">{mentor?.currentCompany}</strong>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-500 mt-2 line-clamp-2">
                      {mentor?.bio}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap gap-2 text-xs">
                    <Link
                      href={`/student/sessions`}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Sessions</span>
                    </Link>
                    <Link
                      href={`/student/goals`}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Target className="w-3.5 h-3.5" />
                      <span>Goals</span>
                    </Link>
                    <Link
                      href={`/student/messages`}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-[#C2F542]/10 hover:bg-emerald-100 dark:hover:bg-[#C2F542]/20 border border-emerald-200 dark:border-[#C2F542]/25 text-emerald-600 dark:text-[#C2F542] font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recommended Matches Preview */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600 dark:text-[#C2F542]" />
              <span>Smart Match Recommendations</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Ranked automatically using multi-factor career goal alignment
            </p>
          </div>
          <Link
            href="/student/matches"
            className="text-xs font-semibold text-emerald-600 dark:text-[#C2F542] hover:text-emerald-700 dark:hover:text-[#D9FF70] flex items-center gap-1"
          >
            <span>View All Matches</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendations.map((item) => (
            <div key={item.mentor.id} className="bg-white dark:bg-[#111411]/95 rounded-2xl p-5 border border-slate-200 dark:border-white/10 flex flex-col justify-between hover:border-emerald-300 dark:hover:border-[#C2F542]/40 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black rounded-full text-xs font-bold">
                    {item.score}% Match
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {item.mentor.availableCapacity} spots free
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white text-base">{item.mentor.fullName}</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-0.5">
                  {item.mentor.currentRole} at {item.mentor.currentCompany}
                </p>

                <p className="text-xs text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-white/5 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 mt-3 leading-relaxed">
                  &ldquo;{item.explanation}&rdquo;
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-zinc-500 font-medium">
                  {item.mentor.industry}
                </span>
                <Link
                  href={`/student/mentors/${item.mentor.id}`}
                  className="font-semibold text-emerald-600 dark:text-[#C2F542] hover:text-emerald-700 dark:hover:text-[#D9FF70]"
                >
                  View & Request &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
