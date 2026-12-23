'use client';

import React, { useEffect, useState } from 'react';
import { Target, CheckCircle2, Circle, Plus, Calendar, Clock, X } from 'lucide-react';
import { api } from '@/lib/api';
import { Goal, Mentorship } from '@/types';
import { formatDate } from '@/lib/utils';

export default function StudentGoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [selectedMentorshipId, setSelectedMentorshipId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // New Goal Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const mentorshipsRes = await api.get('/mentorships?status=ACTIVE');
      const activeMentorships: Mentorship[] = mentorshipsRes?.data || [];
      setMentorships(activeMentorships);

      if (activeMentorships.length > 0) {
        const activeId = selectedMentorshipId || activeMentorships[0]._id;
        setSelectedMentorshipId(activeId);
        const goalsRes = await api.get(`/mentorships/${activeId}/goals`);
        setGoals(goalsRes?.data || []);
      }
    } catch (err) {
      console.error('Fetch goals error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [selectedMentorshipId]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentorshipId) return;

    setSaving(true);
    try {
      await api.post(`/mentorships/${selectedMentorshipId}/goals`, {
        title: goalTitle,
        description: goalDescription,
        targetDate: targetDate ? new Date(targetDate).toISOString() : undefined,
      });
      setIsModalOpen(false);
      setGoalTitle('');
      setGoalDescription('');
      setTargetDate('');
      fetchGoals();
    } catch (err: any) {
      alert(err?.message || 'Failed to create goal');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActionItem = async (itemId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await api.patch(`/goals/action-items/${itemId}/status`, { status: nextStatus });
      fetchGoals();
    } catch (err) {
      console.error('Toggle action item error:', err);
    }
  };

  const handleToggleGoal = async (goalId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    try {
      await api.patch(`/goals/${goalId}/status`, { status: nextStatus });
      fetchGoals();
    } catch (err) {
      console.error('Toggle goal status error:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-[#C2F542]/10 text-emerald-600 dark:text-[#C2F542] text-xs font-semibold mb-2">
            <Target className="w-3.5 h-3.5" />
            <span>Progress & Deliverables</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Goals & Action Items
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
            Track structured learning milestones, technical design deliverables, and assignments set with your mentor.
          </p>
        </div>

        {mentorships.length > 0 && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black rounded-lg text-sm font-semibold shadow transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Goal</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-zinc-500 text-sm">Loading goals...</div>
      ) : goals.length === 0 ? (
        <div className="bg-white dark:bg-[#111411] rounded-xl p-12 text-center border border-slate-200 dark:border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-500 mx-auto flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No goals recorded yet</h3>
          <p className="text-slate-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
            Create structured goals with your mentor to track technical progress and interview preparation milestones.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {goals.map((goal) => {
            const isCompleted = goal.status === 'COMPLETED';
            const actionItems = goal.actionItems || [];
            const completedItems = actionItems.filter((i) => i.status === 'COMPLETED').length;
            const progressPercent = actionItems.length > 0
              ? Math.round((completedItems / actionItems.length) * 100)
              : isCompleted ? 100 : 0;

            return (
              <div
                key={goal._id}
                className="bg-white dark:bg-[#111411] rounded-xl border border-slate-200 dark:border-white/10 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleGoal(goal._id, goal.status)}
                      className="mt-0.5 text-slate-500 dark:text-zinc-500 hover:text-emerald-700 dark:hover:text-[#D9FF70] transition-colors"
                      title="Toggle completion"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#C2F542]" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 dark:text-zinc-600" />
                      )}
                    </button>
                    <div>
                      <h3 className={`font-bold text-base ${isCompleted ? 'line-through text-slate-500 dark:text-zinc-500' : 'text-slate-900 dark:text-white'}`}>
                        {goal.title}
                      </h3>
                      {goal.description && (
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                          {goal.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                    {goal.targetDate && (
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-500" />
                        Target: {formatDate(goal.targetDate)}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 font-semibold text-[11px]">
                      {goal.status}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                    <span>Action Items Progress</span>
                    <span className="font-semibold">{completedItems} of {actionItems.length} completed ({progressPercent}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                    <div className="h-full bg-emerald-600 dark:bg-[#C2F542] transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                </div>

                {/* Action Items List */}
                {actionItems.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Associated Action Items
                    </span>
                    <div className="space-y-1.5">
                      {actionItems.map((item) => {
                        const itemDone = item.status === 'COMPLETED';
                        return (
                          <div
                            key={item._id}
                            onClick={() => handleToggleActionItem(item._id, item.status)}
                            className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#090B09] hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 cursor-pointer transition-colors text-xs"
                          >
                            <div className="flex items-center gap-2">
                              {itemDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#C2F542] shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-400 dark:text-zinc-600 shrink-0" />
                              )}
                              <span className={itemDone ? 'line-through text-slate-500 dark:text-zinc-500' : 'text-slate-800 dark:text-zinc-100 font-medium'}>
                                {item.title}
                              </span>
                            </div>
                            {item.dueDate && (
                              <span className="text-[11px] text-slate-500 dark:text-zinc-500">
                                Due {formatDate(item.dueDate)}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111411] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 relative animate-in fade-in duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-[#C2F542] bg-emerald-50 dark:bg-[#C2F542]/10 px-2 py-0.5 rounded uppercase">
                Goal Planning
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">Define Mentorship Goal</h2>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Goal Title</label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g. Master High-Level System Architecture"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#C2F542] focus:border-emerald-500 dark:focus:border-[#C2F542]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Target Completion Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Goal Description & Deliverables</label>
                <textarea
                  rows={3}
                  value={goalDescription}
                  onChange={(e) => setGoalDescription(e.target.value)}
                  placeholder="Specify key deliverables, practice milestones, or reading..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-xs font-semibold rounded-lg shadow disabled:opacity-40"
                >
                  {saving ? 'Creating...' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
