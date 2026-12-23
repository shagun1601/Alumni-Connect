'use client';

import React, { useEffect, useState, useRef } from 'react';
import { MessageSquare, Send, ShieldCheck, Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { Mentorship, Message } from '@/types';
import { formatDateTime } from '@/lib/utils';

export default function MentorMessagesPage() {
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [selectedMentorship, setSelectedMentorship] = useState<Mentorship | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [sending, setSending] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get('/mentorships?status=ACTIVE')
      .then((res) => {
        const activeList = res?.data || [];
        setMentorships(activeList);
        if (activeList.length > 0) {
          setSelectedMentorship(activeList[0]);
        }
      })
      .catch((err) => console.error('Fetch mentorships error:', err))
      .finally(() => setLoading(false));
  }, []);

  const fetchMessages = (mentorshipId: string) => {
    api.get(`/mentorships/${mentorshipId}/messages`)
      .then((res) => {
        setMessages(res?.data || []);
      })
      .catch((err) => console.error('Fetch messages error:', err));
  };

  useEffect(() => {
    if (selectedMentorship) {
      fetchMessages(selectedMentorship._id);
      const interval = setInterval(() => {
        fetchMessages(selectedMentorship._id);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedMentorship]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !selectedMentorship) return;

    setSending(true);
    try {
      await api.post(`/mentorships/${selectedMentorship._id}/messages`, {
        content: content.trim(),
      });
      setContent('');
      fetchMessages(selectedMentorship._id);
    } catch (err: any) {
      alert(err?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white dark:bg-[#111411] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden flex flex-col md:flex-row h-[75vh]">
        {/* Left: Mentee Conversations */}
        <div className="w-full md:w-80 border-r border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090B09] flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411]">
            <h2 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-[#C2F542]" />
              <span>Mentee Chats</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Direct mentee communication</p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-200 dark:divide-white/10">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-zinc-500">Loading mentees...</div>
            ) : mentorships.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-zinc-500">No active mentees.</div>
            ) : (
              mentorships.map((m) => {
                const isSelected = selectedMentorship?._id === m._id;
                return (
                  <button
                    key={m._id}
                    onClick={() => setSelectedMentorship(m)}
                    className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                      isSelected ? 'bg-white dark:bg-[#111411] border-l-4 border-emerald-600 dark:border-[#C2F542] shadow-sm' : 'hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-600 dark:bg-[#C2F542] flex items-center justify-center text-white dark:text-black font-bold text-xs shrink-0">
                      {m.studentUserId?.fullName?.charAt(0) || 'S'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{m.studentUserId?.fullName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{m.studentProfileId?.degree}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="p-3 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] text-[10px] text-slate-500 dark:text-zinc-500 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542] shrink-0" />
            <span>Alumni privacy strictly protected</span>
          </div>
        </div>

        {/* Right: Messages View */}
        <div className="flex-1 flex flex-col bg-white dark:bg-[#111411]">
          {selectedMentorship ? (
            <>
              <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-white dark:bg-[#111411] shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 dark:bg-[#C2F542] flex items-center justify-center text-white dark:text-black font-bold text-xs">
                    {selectedMentorship.studentUserId?.fullName?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                      {selectedMentorship.studentUserId?.fullName}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      {selectedMentorship.studentProfileId?.degree} • {selectedMentorship.studentProfileId?.academicYear}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] border border-emerald-200 dark:border-[#C2F542]/25 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-[#C2F542]" /> Authorized Relationship
                </span>
              </div>

              {/* Chat history */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-[#090B09]/70">
                {messages.length === 0 ? (
                  <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-xs">
                    No messages yet. Send a welcome note to your mentee!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderRole === 'ALUMNI_MENTOR';
                    return (
                      <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-md rounded-2xl px-4 py-2.5 shadow-sm text-xs ${
                            isMe
                              ? 'bg-emerald-600 dark:bg-[#C2F542] text-white dark:text-black rounded-br-none'
                              : 'bg-white dark:bg-[#111411] text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-white/10 rounded-bl-none'
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          <span
                            className={`block text-[10px] mt-1 text-right ${
                              isMe ? 'text-emerald-100 dark:text-black/65' : 'text-slate-500 dark:text-zinc-500'
                            }`}
                          >
                            {formatDateTime(msg.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Box */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#111411] flex gap-2">
                <input
                  type="text"
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type a message to your mentee..."
                  className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
                <button
                  type="submit"
                  disabled={sending || !content.trim()}
                  className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-xl text-xs font-semibold shadow disabled:opacity-40 transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 dark:text-zinc-500 text-sm">
              Select a conversation to start chatting.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
