'use client';

import React, { useEffect, useState } from 'react';
import { Users, Search, ShieldCheck, CheckCircle, AlertTriangle, UserCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const fetchUsers = () => {
    setLoading(true);
    api.get('/admin/users', {
      search,
      role: roleFilter || undefined,
      page,
      limit: 15,
    })
      .then((res) => {
        setUsers(res?.data || []);
        setPagination(res?.pagination || null);
      })
      .catch((err) => console.error('Fetch users error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setActionMsg(`User role successfully updated to ${newRole}.`);
      fetchUsers();
    } catch (err: any) {
      alert(err?.message || 'Failed to update user role');
    }
  };

  const handleStatusToggle = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await api.patch(`/admin/users/${userId}/status`, { status: nextStatus });
      setActionMsg(`Account status updated to ${nextStatus}.`);
      fetchUsers();
    } catch (err: any) {
      alert(err?.message || 'Failed to update user status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
          <Users className="w-3.5 h-3.5" />
          <span>Access Control & RBAC</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          User & Role Governance
        </h1>
        <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
          Manage system privileges, assign institutional officer roles, and administer account states.
        </p>
      </div>

      {actionMsg && (
        <div className="p-3.5 bg-emerald-50 dark:bg-[#C2F542]/10 border border-emerald-200 dark:border-[#C2F542]/25 rounded-xl text-emerald-600 dark:text-[#C2F542] text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#C2F542] shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white dark:bg-[#111411] p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); fetchUsers(); } }}
            placeholder="Search users by name or email..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="ALUMNI_MENTOR">Alumni Mentors</option>
          <option value="ALUMNI_OFFICER">Alumni Officers</option>
          <option value="PLACEMENT_OFFICER">Placement Officers</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading user directory...</div>
      ) : (
        <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10 text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#090B09] text-slate-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">User Details</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Account Status</th>
                  <th className="px-6 py-3.5">Created</th>
                  <th className="px-6 py-3.5 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">{u.fullName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">{u.email}</div>
                    </td>
                    <td className="px-6 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111411]"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="ALUMNI_MENTOR">ALUMNI_MENTOR</option>
                        <option value="ALUMNI_OFFICER">ALUMNI_OFFICER</option>
                        <option value="PLACEMENT_OFFICER">PLACEMENT_OFFICER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25'
                            : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 dark:text-zinc-400">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => handleStatusToggle(u._id, u.status)}
                        className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                          u.status === 'ACTIVE'
                            ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30'
                            : 'text-emerald-600 dark:text-[#C2F542] hover:bg-emerald-100 dark:hover:bg-[#C2F542]/15 border border-emerald-200 dark:border-[#C2F542]/25'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Page {pagination.page} of {pagination.pages} ({pagination.total} users)
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.pages}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
