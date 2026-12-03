'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  GraduationCap,
  Users,
  Compass,
  Sparkles,
  Inbox,
  Calendar,
  Target,
  MessageSquare,
  ShieldCheck,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  User as UserIcon,
  Activity,
  Menu,
  X,
  Clock,
} from 'lucide-react';
import { api } from '@/lib/api';

export function Navbar() {
  const { user, isAuthenticated, role, logout } = useAuth();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications')
        .then((res) => {
          if (res?.unreadCount !== undefined) {
            setUnreadCount(res.unreadCount);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, pathname]);

  // Define navigation links by role
  let navLinks: Array<{ label: string; href: string; icon: any }> = [];

  if (role === 'STUDENT') {
    navLinks = [
      { label: 'Dashboard', href: '/student/dashboard', icon: Target },
      { label: 'Discover Mentors', href: '/student/mentors', icon: Compass },
      { label: 'Smart Matches', href: '/student/matches', icon: Sparkles },
      { label: 'Requests', href: '/student/requests', icon: Clock },
      { label: 'Sessions', href: '/student/sessions', icon: Calendar },
      { label: 'Goals', href: '/student/goals', icon: Target },
      { label: 'Messages', href: '/student/messages', icon: MessageSquare },
    ];
  } else if (role === 'ALUMNI_MENTOR') {
    navLinks = [
      { label: 'Dashboard', href: '/mentor/dashboard', icon: Target },
      { label: 'Active Mentees', href: '/mentor/mentees', icon: Users },
      { label: 'Incoming Requests', href: '/mentor/requests', icon: Inbox },
      { label: 'Sessions', href: '/mentor/sessions', icon: Calendar },
      { label: 'Capacity & Availability', href: '/mentor/capacity', icon: Settings },
      { label: 'Messages', href: '/mentor/messages', icon: MessageSquare },
      { label: 'Verification', href: '/mentor/verification-status', icon: ShieldCheck },
    ];
  } else if (role === 'ALUMNI_OFFICER' || role === 'ADMIN') {
    navLinks = [
      { label: 'Officer Dashboard', href: '/officer/dashboard', icon: BarChart3 },
      { label: 'Verification Queue', href: '/officer/verification', icon: ShieldCheck },
      { label: 'Mentor Directory', href: '/officer/mentors', icon: Users },
      { label: 'Engagement Health', href: '/officer/engagement', icon: Activity },
      { label: 'Programme Analytics', href: '/officer/analytics', icon: BarChart3 },
      ...(role === 'ADMIN'
        ? [
            { label: 'User Roles', href: '/admin/users', icon: Users },
            { label: 'Settings', href: '/admin/settings', icon: Settings },
            { label: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck },
          ]
        : []),
    ];
  } else if (role === 'PLACEMENT_OFFICER') {
    navLinks = [
      { label: 'Placement Dashboard', href: '/officer/dashboard', icon: BarChart3 },
      { label: 'Programme Analytics', href: '/officer/analytics', icon: BarChart3 },
      { label: 'Mentor Directory', href: '/student/mentors', icon: Compass },
    ];
  } else {
    // Public / Visitor
    navLinks = [
      { label: 'Home', href: '/', icon: GraduationCap },
      { label: 'Browse Mentors', href: '/student/mentors', icon: Compass },
    ];
  }

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm group-hover:bg-emerald-500 transition-colors">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight text-white block leading-tight">
                  AlumniConnect
                </span>
                <span className="text-[10px] text-emerald-400 font-medium tracking-wide uppercase">
                  Verified Mentorship Platform
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-800 text-emerald-400 border border-slate-700'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right Action Menu */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Notifications Bell */}
                <Link
                  href={role === 'STUDENT' ? '/student/notifications' : '/mentor/dashboard'}
                  className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile Pill */}
                <Link
                  href={
                    role === 'STUDENT'
                      ? '/student/profile'
                      : role === 'ALUMNI_MENTOR'
                      ? '/mentor/profile'
                      : '/officer/dashboard'
                  }
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-sm hover:border-slate-600 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-semibold text-white">
                    {user?.fullName?.charAt(0) || 'U'}
                  </div>
                  <span className="text-slate-200 font-medium text-xs max-w-[120px] truncate">
                    {user?.fullName}
                  </span>
                  <span className="text-[10px] uppercase font-semibold text-emerald-400 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700">
                    {role?.replace('_', ' ')}
                  </span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-rose-400 hover:bg-rose-950/30 border border-rose-900/40 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 rounded-md text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register/student"
                  className="px-3.5 py-1.5 rounded-md text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
                >
                  Join as Student
                </Link>
              </div>
            )}

            {/* Mobile menu hamburger */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive
                    ? 'bg-slate-800 text-emerald-400 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
