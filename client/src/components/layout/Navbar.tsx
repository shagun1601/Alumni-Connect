'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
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
  Sun,
  Moon,
} from 'lucide-react';
import { api } from '@/lib/api';

export function Navbar() {
  const { user, isAuthenticated, role, logout } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();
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
    <header className="sticky top-3 z-50 px-3 sm:px-6 lg:px-8">
      <nav className="max-w-7xl mx-auto rounded-2xl bg-white/90 dark:bg-[#101310]/85 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-white shadow-sm dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] transition-colors">
        <div className="px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 dark:bg-[#171C17] border border-emerald-700/20 dark:border-white/10 flex items-center justify-center shadow-sm group-hover:border-emerald-500 dark:group-hover:border-[#C2F542]/60 transition-colors">
                  <svg className="w-5 h-5 text-white dark:text-[#C2F542]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 12L4 5.5V18.5L12 12ZM12 12L20 5.5V18.5L12 12Z" />
                  </svg>
                </div>
                <div>
                  <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white block leading-tight">
                    AlumniConnect
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-[#C2F542]/80 font-medium tracking-wider uppercase hidden sm:block">
                    Verified Mentorship
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Nav Items */}
            <div className="hidden md:flex items-center space-x-1 overflow-x-auto max-w-2xl">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-white/10 text-emerald-700 dark:text-[#C2F542] border border-emerald-200 dark:border-white/10 shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right Action Menu */}
            <div className="flex items-center gap-2">
              {/* Light / Dark Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#C2F542] text-xs font-medium transition-colors cursor-pointer"
              >
                {mounted && theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4" />
                    <span className="hidden lg:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" />
                    <span className="hidden lg:inline">Dark</span>
                  </>
                )}
              </button>

              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {/* Notifications Bell */}
                  <Link
                    href="/notifications"
                    className="relative p-2 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent hover:border-slate-200 dark:hover:border-white/10 rounded-lg transition-colors"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 dark:bg-[#C2F542] text-[10px] font-bold text-white dark:text-black">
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
                    className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#171C17] border border-slate-200 dark:border-white/10 text-xs hover:border-emerald-300 dark:hover:border-[#C2F542]/50 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-600 dark:bg-[#C2F542] flex items-center justify-center text-xs font-bold text-white dark:text-black">
                      {user?.fullName?.charAt(0) || 'U'}
                    </div>
                    <span className="text-slate-800 dark:text-zinc-200 font-medium text-xs max-w-[110px] truncate">
                      {user?.fullName}
                    </span>
                    <span className="text-[10px] uppercase font-semibold text-emerald-700 dark:text-[#C2F542] px-1.5 py-0.5 rounded bg-white dark:bg-black/50 border border-slate-200 dark:border-white/10">
                      {role?.replace('_', ' ')}
                    </span>
                  </Link>

                  {/* Logout Button */}
                  <button
                    onClick={logout}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register/student"
                    className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-emerald-600 dark:bg-white dark:text-black dark:hover:bg-[#C2F542] shadow-sm transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}

              {/* Mobile menu hamburger */}
              <div className="flex md:hidden">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-white/10 px-4 pt-2 pb-4 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-white/10 text-emerald-700 dark:text-[#C2F542] font-semibold'
                      : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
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
    </header>
  );
}
