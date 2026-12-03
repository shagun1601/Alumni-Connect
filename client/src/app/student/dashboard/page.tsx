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
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-slate-700">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-2">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Student Career Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.fullName || 'Student'}!
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            {profile?.degree || 'Computer Science'} • {profile?.department || 'Engineering'}
          </p>
        </div>

        <div className="flex gap-2.5">
          <Link
            href="/student/matches"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>View Smart Matches</span>
          </Link>
          <Link
            href="/student/mentors"
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs sm:text-sm font-medium transition-colors"
          >
            Browse Directory
          </Link>
        </div>
      </div>

      {/* Metrics & Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Active Mentorships
            </span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {mentorships.length}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Pending Requests
            </span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {requests.length}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Career Profile Status
            </span>
            <span className="text-xs font-bold text-emerald-600 mt-1 block flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> 100% Completed
            </span>
          </div>
          <Link
            href="/student/profile"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 px-3 py-1.5 rounded bg-emerald-50 border border-emerald-200"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Active Mentorships Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>Your Active Mentorships</span>
          </h2>
        </div>

        {mentorships.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">No active mentorship yet</h3>
            <p className="text-slate-500 text-xs max-w-md mx-auto">
              Discover verified alumni in your target industry and request a mentorship to start scheduling sessions and tracking goals.
            </p>
            <Link
              href="/student/matches"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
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
                <div key={m._id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Active Mentorship
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        Health: <strong className="text-emerald-700">{m.engagementHealth}</strong>
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-lg">{mentor?.fullName || 'Verified Alumnus'}</h3>
                    <p className="text-xs text-slate-600 font-medium">
                      {mentor?.currentRole} at <strong className="text-slate-900">{mentor?.currentCompany}</strong>
                    </p>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {mentor?.bio}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2 text-xs">
                    <Link
                      href={`/student/sessions`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Sessions</span>
                    </Link>
                    <Link
                      href={`/student/goals`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium flex items-center gap-1.5"
                    >
                      <Target className="w-3.5 h-3.5" />
                      <span>Goals</span>
                    </Link>
                    <Link
                      href={`/student/messages`}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-medium flex items-center gap-1.5"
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
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>Smart Match Recommendations</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranked automatically using multi-factor career goal alignment
            </p>
          </div>
          <Link
            href="/student/matches"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>View All Matches</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendations.map((item) => (
            <div key={item.mentor.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-xs font-bold">
                    {item.score}% Match
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {item.mentor.availableCapacity} spots free
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{item.mentor.fullName}</h3>
                <p className="text-xs text-slate-600 font-medium">
                  {item.mentor.currentRole} at {item.mentor.currentCompany}
                </p>

                <p className="text-xs text-emerald-800 bg-emerald-50/70 p-2 rounded-lg border border-emerald-100 mt-3 leading-relaxed">
                  "{item.explanation}"
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">
                  {item.mentor.industry}
                </span>
                <Link
                  href={`/student/mentors/${item.mentor.id}`}
                  className="font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  View & Request →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
