'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  Calendar, CheckCircle, Clock, Target, MessageSquare, Star, ArrowLeft,
  Send, Plus, AlertCircle, Shield, Briefcase, CheckSquare, Square
} from 'lucide-react';
import Link from 'next/link';

interface MentorshipDetail {
  _id: string;
  mentorUserId?: {
    _id: string;
    fullName: string;
    profilePictureUrl?: string;
  };
  mentorProfileId?: {
    _id: string;
    fullName: string;
    currentCompany?: string;
    currentRole?: string;
    industry?: string;
    skills?: string[];
    expertiseTags?: string[];
  };
  studentUserId?: {
    _id: string;
    fullName: string;
  };
  status: string;
  engagementHealth?: string;
  startDate: string;
  lastActivityAt?: string;
  endDate?: string;
}

interface Session {
  _id: string;
  title: string;
  agenda?: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingUrl?: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
  studentNotes?: string;
  mentorNotes?: string;
}

interface ActionItem {
  _id: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: 'PENDING' | 'COMPLETED';
}

interface Goal {
  _id: string;
  title: string;
  description?: string;
  targetDate?: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  actionItems?: ActionItem[];
}

interface Message {
  _id: string;
  senderId: string;
  senderRole: string;
  content: string;
  createdAt: string;
}

export default function MentorshipWorkspacePage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'goals' | 'messages' | 'feedback'>('overview');
  const [mentorship, setMentorship] = useState<MentorshipDetail | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Message input state
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Goal form state
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalTargetDate, setGoalTargetDate] = useState('');

  // Session form state
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionAgenda, setSessionAgenda] = useState('');
  const [sessionDate, setSessionDate] = useState('');
  const [sessionDuration, setSessionDuration] = useState('45');
  const [sessionUrl, setSessionUrl] = useState('');

  // Feedback form state
  const [overallRating, setOverallRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [usefulnessRating, setUsefulnessRating] = useState(5);
  const [goalProgressRating, setGoalProgressRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadMentorshipData();
  }, [id]);

  async function loadMentorshipData() {
    setLoading(true);
    setError(null);
    try {
      const [mRes, sRes, gRes, msgRes] = await Promise.all([
        api.get<{ data: MentorshipDetail }>(`/mentorships/${id}`),
        api.get<{ data: Session[] }>(`/mentorships/${id}/sessions`),
        api.get<{ data: Goal[] }>(`/mentorships/${id}/goals`),
        api.get<{ data: Message[] }>(`/mentorships/${id}/messages`),
      ]);

      setMentorship(mRes?.data || null);
      setSessions(Array.isArray(sRes?.data) ? sRes.data : []);
      setGoals(Array.isArray(gRes?.data) ? gRes.data : []);
      setMessages(Array.isArray(msgRes?.data) ? msgRes.data : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load mentorship details');
    } finally {
      setLoading(false);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSendingMsg(true);
    try {
      const res = await api.post<{ data: Message }>(`/mentorships/${id}/messages`, { content: newMessage.trim() });
      if (res?.data) {
        setMessages((prev) => [...prev, res.data]);
      }
      setNewMessage('');
    } catch (err: any) {
      alert(err.message || 'Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  }

  async function handleCreateGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    try {
      const res = await api.post<{ data: Goal }>(`/mentorships/${id}/goals`, {
        title: goalTitle.trim(),
        description: goalDesc.trim() || undefined,
        targetDate: goalTargetDate ? new Date(goalTargetDate).toISOString() : undefined,
      });
      if (res?.data) {
        setGoals((prev) => [res.data, ...prev]);
      }
      setShowGoalForm(false);
      setGoalTitle('');
      setGoalDesc('');
      setGoalTargetDate('');
    } catch (err: any) {
      alert(err.message || 'Failed to create goal');
    }
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionTitle.trim() || !sessionDate) return;
    try {
      const res = await api.post<{ data: Session }>(`/mentorships/${id}/sessions`, {
        title: sessionTitle.trim(),
        agenda: sessionAgenda.trim() || undefined,
        scheduledAt: new Date(sessionDate).toISOString(),
        durationMinutes: parseInt(sessionDuration, 10),
        meetingUrl: sessionUrl.trim() || '',
      });
      if (res?.data) {
        setSessions((prev) => [res.data, ...prev]);
      }
      setShowSessionForm(false);
      setSessionTitle('');
      setSessionAgenda('');
      setSessionDate('');
      setSessionUrl('');
    } catch (err: any) {
      alert(err.message || 'Failed to schedule session');
    }
  }

  async function handleSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post(`/mentorships/${id}/feedback`, {
        overallRating,
        communicationRating,
        usefulnessRating,
        goalProgressRating,
        comments: feedbackComment.trim() || undefined,
      });
      setFeedbackSuccess(true);
    } catch (err: any) {
      alert(err.message || 'Failed to submit feedback');
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center text-slate-500">
        <Clock className="w-8 h-8 animate-spin mx-auto text-emerald-600 mb-3" />
        <p>Loading mentorship workspace...</p>
      </div>
    );
  }

  if (error || !mentorship) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl flex items-start gap-4">
          <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-lg">Unable to load mentorship</h3>
            <p className="text-sm mt-1">{error || 'Mentorship not found'}</p>
            <button
              onClick={() => router.push('/student/dashboard')}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const mentorProfile = mentorship.mentorProfileId;
  const mentorName = mentorProfile?.fullName || mentorship.mentorUserId?.fullName || 'Verified Alumni Mentor';
  const mentorSkills = mentorProfile?.skills?.length ? mentorProfile.skills : mentorProfile?.expertiseTags || [];
  const completedSessionsCount = sessions.filter((s) => s.status === 'COMPLETED').length;
  const currentUserId = user?.id || (user as any)?._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-6 text-sm text-slate-500">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-emerald-600">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-900">Mentorship Workspace</span>
      </div>

      {/* Hero Banner with Privacy Assurance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-800 text-white flex items-center justify-center font-bold text-2xl shadow-inner shrink-0">
              {mentorName.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{mentorName}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Verified Alumni
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  {mentorship.status}
                </span>
              </div>
              <p className="text-slate-600 mt-1 flex items-center gap-2 text-sm">
                <Briefcase className="w-4 h-4 text-slate-400" />
                {mentorProfile?.currentRole || 'Industry Professional'} {mentorProfile?.currentCompany ? `at ${mentorProfile.currentCompany}` : ''}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {mentorSkills.slice(0, 4).map((skill, idx) => (
                  <span key={idx} className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <Shield className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-800 block">Privacy-First Communication</span>
              Direct communication is managed via platform messaging and scheduled sessions.
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 mt-8 -mb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Briefcase },
            { id: 'sessions', label: `Sessions (${sessions.length})`, icon: Calendar },
            { id: 'goals', label: `Goals (${goals.length})`, icon: Target },
            { id: 'messages', label: `Messages (${messages.length})`, icon: MessageSquare },
            { id: 'feedback', label: 'Feedback', icon: Star },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-600" /> Mentorship Goals at a Glance
              </h2>
              {goals.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <p>No goals defined yet.</p>
                  <button
                    onClick={() => setActiveTab('goals')}
                    className="mt-3 text-sm text-emerald-600 font-medium hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add your first goal
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {goals.slice(0, 3).map((g) => (
                    <div key={g._id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-slate-900 text-sm">{g.title}</h4>
                        <span className="text-xs px-2 py-0.5 rounded font-medium bg-slate-200 text-slate-700">
                          {g.status}
                        </span>
                      </div>
                      {g.description && <p className="text-xs text-slate-600 mt-1">{g.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" /> Next Upcoming Session
              </h2>
              {sessions.filter((s) => s.status === 'SCHEDULED' || s.status === 'RESCHEDULED').length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <p>No upcoming sessions scheduled.</p>
                  <button
                    onClick={() => {
                      setActiveTab('sessions');
                      setShowSessionForm(true);
                    }}
                    className="mt-3 text-sm text-emerald-600 font-medium hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Propose a session
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {sessions
                    .filter((s) => s.status === 'SCHEDULED' || s.status === 'RESCHEDULED')
                    .slice(0, 2)
                    .map((s) => (
                      <div key={s._id} className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg">
                        <div className="flex justify-between items-start">
                          <h4 className="font-semibold text-emerald-950 text-sm">{s.title}</h4>
                          <span className="text-xs px-2 py-0.5 rounded font-medium bg-emerald-200 text-emerald-900">
                            {s.durationMinutes} mins
                          </span>
                        </div>
                        <p className="text-xs text-emerald-700 mt-2 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(s.scheduledAt).toLocaleString()}
                        </p>
                        {s.meetingUrl && (
                          <a
                            href={s.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            Open Meeting Link &rarr;
                          </a>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-3">Relationship Metadata</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Started On</dt>
                  <dd className="font-medium text-slate-800">
                    {new Date(mentorship.startDate).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Completed Sessions</dt>
                  <dd className="font-medium text-slate-800">{completedSessionsCount}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Engagement Health</dt>
                  <dd className="font-medium text-slate-800">{mentorship.engagementHealth || 'HEALTHY'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Mentorship Status</dt>
                  <dd className="font-medium text-slate-800">{mentorship.status}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* 2. SESSIONS TAB */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Mentorship Sessions</h2>
            <button
              onClick={() => setShowSessionForm(!showSessionForm)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> {showSessionForm ? 'Cancel' : 'Schedule Session'}
            </button>
          </div>

          {showSessionForm && (
            <form onSubmit={handleCreateSession} className="bg-white p-6 rounded-xl border border-emerald-200 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-900">Schedule New Session</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Session Title *</label>
                  <input
                    type="text"
                    required
                    value={sessionTitle}
                    onChange={(e) => setSessionTitle(e.target.value)}
                    placeholder="e.g., Resume Review & Technical Interview Prep"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Duration (Minutes)</label>
                  <select
                    value={sessionDuration}
                    onChange={(e) => setSessionDuration(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Meeting Link (Google Meet/Zoom)</label>
                  <input
                    type="url"
                    value={sessionUrl}
                    onChange={(e) => setSessionUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Session Goals / Agenda</label>
                <textarea
                  rows={2}
                  value={sessionAgenda}
                  onChange={(e) => setSessionAgenda(e.target.value)}
                  placeholder="Outline topics to discuss..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700"
              >
                Confirm Booking
              </button>
            </form>
          )}

          {sessions.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200 text-slate-500">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p>No sessions recorded for this mentorship.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((sess) => (
                <div key={sess._id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-slate-900">{sess.title}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                        sess.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sess.status === 'CANCELLED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {sess.status}
                      </span>
                    </div>
                    {sess.agenda && <p className="text-sm text-slate-600 mt-1">{sess.agenda}</p>}
                    <p className="text-xs text-slate-500 mt-2 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(sess.scheduledAt).toLocaleString()} ({sess.durationMinutes} mins)
                    </p>
                  </div>

                  {sess.meetingUrl && sess.status === 'SCHEDULED' && (
                    <a
                      href={sess.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-medium rounded-lg text-center"
                    >
                      Join Meeting
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. GOALS TAB */}
      {activeTab === 'goals' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Career Goals & Action Items</h2>
            <button
              onClick={() => setShowGoalForm(!showGoalForm)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> {showGoalForm ? 'Cancel' : 'Add New Goal'}
            </button>
          </div>

          {showGoalForm && (
            <form onSubmit={handleCreateGoal} className="bg-white p-6 rounded-xl border border-emerald-200 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-900">Create Mentorship Goal</h3>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Goal Title *</label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g., Master System Design Interview Fundamentals"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={goalTargetDate}
                    onChange={(e) => setGoalTargetDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Description / Context</label>
                  <input
                    type="text"
                    value={goalDesc}
                    onChange={(e) => setGoalDesc(e.target.value)}
                    placeholder="Short summary of what success looks like"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700"
              >
                Save Goal
              </button>
            </form>
          )}

          {goals.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200 text-slate-500">
              <Target className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p>No career goals created yet. Work with your mentor to define key milestones.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {goals.map((g) => (
                <div key={g._id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-base">{g.title}</h4>
                      {g.description && <p className="text-sm text-slate-600 mt-1">{g.description}</p>}
                      {g.targetDate && (
                        <p className="text-xs text-slate-400 mt-2">
                          Target Completion: {new Date(g.targetDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-slate-100 text-slate-700">
                      {g.status}
                    </span>
                  </div>

                  {g.actionItems && g.actionItems.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        Action Items
                      </h5>
                      <div className="space-y-2">
                        {g.actionItems.map((item) => {
                          const isCompleted = item.status === 'COMPLETED';
                          return (
                            <div key={item._id} className="flex items-center gap-2 text-sm text-slate-700">
                              {isCompleted ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400" />
                              )}
                              <span className={isCompleted ? 'line-through text-slate-400' : ''}>
                                {item.title}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. MESSAGES TAB */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                {mentorName.charAt(0)}
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">{mentorName}</h4>
                <p className="text-xs text-slate-500">Mentorship Conversation</p>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">No messages yet. Send a greeting to start your conversation!</p>
              </div>
            ) : (
              messages.map((m) => {
                const isMine = currentUserId ? m.senderId === currentUserId : m.senderRole === user?.role;
                return (
                  <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-md rounded-2xl px-4 py-2.5 text-sm ${
                        isMine
                          ? 'bg-emerald-600 text-white rounded-br-none'
                          : 'bg-slate-100 text-slate-900 rounded-bl-none'
                      }`}
                    >
                      <p>{m.content}</p>
                      <span className={`block text-[10px] mt-1 ${isMine ? 'text-emerald-100' : 'text-slate-400'}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={sendingMsg || !newMessage.trim()}
              className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      )}

      {/* 5. FEEDBACK TAB */}
      {activeTab === 'feedback' && (
        <div className="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Mentorship Feedback</h2>
            <p className="text-sm text-slate-500 mt-1">
              Share constructive feedback regarding your mentoring relationship. Your feedback helps us maintain high quality guidance.
            </p>
          </div>

          {feedbackSuccess ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Thank you! Your feedback has been recorded.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              {[
                { label: 'Overall Rating', val: overallRating, setter: setOverallRating },
                { label: 'Communication Clarity', val: communicationRating, setter: setCommunicationRating },
                { label: 'Guidance Usefulness', val: usefulnessRating, setter: setUsefulnessRating },
                { label: 'Goal Progress Impact', val: goalProgressRating, setter: setGoalProgressRating },
              ].map((dim) => (
                <div key={dim.label}>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">{dim.label} (1 to 5 Stars)</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => dim.setter(star)}
                        className="p-1 text-yellow-400 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${star <= dim.val ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Comments & Impact (Optional)
                </label>
                <textarea
                  rows={4}
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="How did this mentorship support your academic and professional development?"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>

              <button
                type="submit"
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700"
              >
                Submit Feedback
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
