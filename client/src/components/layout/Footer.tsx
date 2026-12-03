import React from 'react';
import Link from 'next/link';
import { GraduationCap, ShieldCheck, Lock, HeartHandshake } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-base">AlumniConnect Platform</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              A university-grade alumni mentorship and career engagement platform designed to protect mentor time, preserve alumni privacy, and empower students through explainable career matching and progress tracking.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> University Verified
              </span>
              <span className="flex items-center gap-1">
                <Lock className="w-4 h-4 text-emerald-400" /> Zero Contact Leakage
              </span>
              <span className="flex items-center gap-1">
                <HeartHandshake className="w-4 h-4 text-emerald-400" /> Strict Capacity Limits
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-3">
              Mentorship Roles
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/register/student" className="hover:text-emerald-400 transition-colors">
                  Join as Student Mentee
                </Link>
              </li>
              <li>
                <Link href="/register/alumni" className="hover:text-emerald-400 transition-colors">
                  Apply as Alumni Mentor
                </Link>
              </li>
              <li>
                <Link href="/student/mentors" className="hover:text-emerald-400 transition-colors">
                  Browse Verified Mentors
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-400 transition-colors">
                  Officer & Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional Compliance */}
          <div>
            <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-3">
              Academic Governance
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="text-slate-400">Institutional ID Verification</span>
              </li>
              <li>
                <span className="text-slate-400">FERPA & Privacy Compliant</span>
              </li>
              <li>
                <span className="text-slate-400">Multi-Factor Matching Engine</span>
              </li>
              <li>
                <span className="text-slate-400">Audit Trail & Engagement Monitoring</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} University Alumni Relations & Career Services. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Production-Grade Academic Engineering Project</p>
        </div>
      </div>
    </footer>
  );
}
