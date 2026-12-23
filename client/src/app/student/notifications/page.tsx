'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Clock, ShieldCheck, Calendar, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { NotificationItem } from '@/types';
import { formatDateTime } from '@/lib/utils';

export default function StudentNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchNotifications = () => {
    setLoading(true);
    api.get('/notifications')
      .then((res) => {
        setNotifications(res?.data || []);
      })
      .catch((err) => console.error('Fetch notifications error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Mark all read error:', err);
    }
  };

  const handleMarkOneRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Mark read error:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Notifications
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mt-0.5">
            Updates regarding verification decisions, incoming session invites, and feedback reminders.
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="px-3.5 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-zinc-300 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-2">
          <Bell className="w-8 h-8 text-slate-400 dark:text-zinc-600 mx-auto" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">All caught up!</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs">You have no unread notifications at this time.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              onClick={() => !item.isRead && handleMarkOneRead(item._id)}
              className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 cursor-pointer ${
                item.isRead
                  ? 'bg-white dark:bg-[#111411] border-slate-200 dark:border-white/10 opacity-80'
                  : 'bg-emerald-50/50 dark:bg-[#C2F542]/5 border-emerald-200 dark:border-[#C2F542]/25 shadow-sm'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</span>
                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-[#C2F542]"></span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{item.message}</p>
                <span className="text-[10px] text-slate-500 dark:text-zinc-500 block pt-1">
                  {formatDateTime(item.createdAt)}
                </span>
              </div>

              {item.link && (
                <Link
                  href={item.link}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black text-xs font-semibold hover:bg-emerald-500 dark:hover:bg-[#D5FF68] shrink-0 transition-colors"
                >
                  View
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
