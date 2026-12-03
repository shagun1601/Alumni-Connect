'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Star, CheckCircle, MessageSquare, Briefcase, Calendar } from 'lucide-react';
import Link from 'next/link';

interface Mentorship {
  _id: string;
  mentorId: {
    _id: string;
    fullName: string;
    currentCompany?: string;
    currentRole?: string;
  };
  status: string;
  startDate: string;
}

export default function StudentFeedbackPage() {
  const { user } = useAuth();
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMentorships();
  }, []);

  async function loadMentorships() {
    setLoading(true);
    try {
      const data = await api.get<Mentorship[]>('/mentorships');
      setMentorships(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Mentorship Feedback</h1>
        <p className="text-sm text-slate-500 mt-1">
          Provide constructive feedback to help mentors improve and recognise outstanding guidance.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading mentorships...</div>
      ) : mentorships.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
          <Star className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900">No Mentorships to Review</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Once you have an active or completed mentorship relationship, you can submit ratings and feedback here.
          </p>
          <Link
            href="/student/matches"
            className="mt-4 inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            Find a Mentor
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mentorships.map((m) => (
            <div key={m._id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                    {m.mentorId?.fullName?.charAt(0) || 'M'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{m.mentorId?.fullName}</h3>
                    <p className="text-xs text-slate-500">
                      {m.mentorId?.currentRole || 'Mentor'} {m.mentorId?.currentCompany ? `at ${m.mentorId.currentCompany}` : ''}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-2 mb-4">
                  <Calendar className="w-3.5 h-3.5" />
                  Started: {new Date(m.startDate).toLocaleDateString()}
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 font-medium text-slate-700 ml-auto">
                    {m.status}
                  </span>
                </div>
              </div>
              <Link
                href={`/student/mentorships/${m._id}`}
                className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium text-center flex items-center justify-center gap-2"
              >
                <Star className="w-4 h-4" /> Open Mentorship & Submit Feedback
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
