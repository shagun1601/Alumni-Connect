'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';

/**
 * Enforces role-based route protection on the client side while waiting cleanly for auth hydration.
 */
function getAllowedRoles(pathname: string): UserRole[] | null {
  if (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/unauthorized' ||
    pathname.startsWith('/register')
  ) {
    return null; // Public route
  }

  // Publicly browsable mentor directory & profile detail (student-safe DTO)
  if (pathname === '/student/mentors' || pathname.startsWith('/student/mentors/')) {
    return null;
  }

  if (pathname === '/notifications') {
    return ['STUDENT', 'ALUMNI_MENTOR', 'ALUMNI_OFFICER', 'PLACEMENT_OFFICER', 'ADMIN'];
  }

  if (pathname.startsWith('/student')) {
    return ['STUDENT'];
  }

  if (pathname.startsWith('/mentor')) {
    return ['ALUMNI_MENTOR'];
  }

  if (pathname.startsWith('/officer/verification') || pathname.startsWith('/officer/mentors') || pathname.startsWith('/officer/engagement')) {
    return ['ALUMNI_OFFICER', 'ADMIN'];
  }

  if (pathname.startsWith('/officer')) {
    return ['ALUMNI_OFFICER', 'PLACEMENT_OFFICER', 'ADMIN'];
  }

  if (pathname.startsWith('/admin')) {
    return ['ADMIN'];
  }

  return null;
}

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, isAuthenticated, role } = useAuth();

  const allowedRoles = getAllowedRoles(pathname);

  useEffect(() => {
    if (loading || !allowedRoles) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (!role || !allowedRoles.includes(role)) {
      router.replace('/unauthorized');
    }
  }, [loading, isAuthenticated, role, allowedRoles, router]);

  if (allowedRoles && (loading || !isAuthenticated || !role || !allowedRoles.includes(role))) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500 dark:text-zinc-400">
        Verifying access permissions...
      </div>
    );
  }

  return <>{children}</>;
}
