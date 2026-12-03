'use client';

import React, { useEffect, useState, useRef } from 'react';
import { MessageSquare, Send, ShieldCheck, Lock, User as UserIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Mentorship, Message } from '@/types';
import { formatDateTime } from '@/lib/utils';

export default function StudentMessagesPage() {
  const { user } = useAuth();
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row h-[75vh]">
        {/* Left: Mentorships Conversations List */}
        <div className="w-full md:w-80 border-r border-slate-200 bg-slate-50 flex flex-col">
          <div className="p-4 border-b border-slate-200 bg-white">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>Mentorship Chats</span>
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">Authorized 1-on-1 conversations</p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-400">Loading conversations...</div>
            ) : mentorships.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">No active mentorships.</div>
            ) : (
              mentorships.map((m) => {
                const mentor = m.mentorProfileId;
                const isSelected = selectedMentorship?._id === m._id;
                return (
                  <button
                    key={m._id}
                    onClick={() => setSelectedMentorship(m)}
                    className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                      isSelected ? 'bg-white border-l-4 border-emerald-600 shadow-sm' : 'hover:bg-slate-100/60'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                      {mentor?.fullName?.charAt(0) || 'M'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 text-sm truncate">{mentor?.fullName}</div>
                      <div className="text-[11px] text-slate-500 truncate">{mentor?.currentRole} at {mentor?.currentCompany}</div>
                      <div className="text-[10px] text-emerald-600 font-medium mt-1">Health: {m.engagementHealth}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="p-3 border-t border-slate-200 bg-white text-[10px] text-slate-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Alumni contact details protected</span>
          </div>
        </div>

        {/* Right: Message Window */}
        <div className="flex-1 flex flex-col bg-white">
          {selectedMentorship ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                    {selectedMentorship.mentorProfileId?.fullName?.charAt(0) || 'M'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      {selectedMentorship.mentorProfileId?.fullName}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {selectedMentorship.mentorProfileId?.currentRole} at {selectedMentorship.mentorProfileId?.currentCompany}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> In-Platform Secure Chat
                </span>
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
                {messages.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 text-xs">
                    No messages yet. Send a greeting to begin your conversation!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderRole === 'STUDENT';
                    return (
                      <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-md rounded-2xl px-4 py-2.5 shadow-sm text-xs ${
                            isMe
                              ? 'bg-emerald-600 text-white rounded-br-none'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          <span
                            className={`block text-[10px] mt-1 text-right ${
                              isMe ? 'text-emerald-200' : 'text-slate-400'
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

              {/* Message Input Box */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2">
                <input
                  type="text"
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type a message to your mentor..."
                  className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={sending || !content.trim()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow disabled:opacity-40 transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              Select a conversation to start chatting.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
