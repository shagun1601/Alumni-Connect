import { z } from 'zod';
import { VerificationStatus, SessionStatus, GoalStatus, ActionItemStatus } from '../types';

export const submitVerificationSchema = z.object({
  institutionalId: z.string().min(2, 'Institutional ID is required').trim(),
  graduationYear: z.number().int().min(1950).max(2030),
  degree: z.string().min(2).trim(),
  department: z.string().min(2).trim(),
  currentCompany: z.string().min(2).trim(),
  currentRole: z.string().min(2).trim(),
  documentNote: z.string().optional(),
});

export const officerDecisionSchema = z.object({
  decision: z.enum([VerificationStatus.APPROVED, VerificationStatus.REJECTED]),
  reason: z.string().optional(),
});

export const createMentorshipRequestSchema = z.object({
  mentorId: z.string().min(1, 'Mentor ID is required'),
  objective: z.string().min(20, 'Please state your mentoring objective in at least 20 characters').trim(),
  targetTopics: z.array(z.string()).min(1, 'Please specify at least one target topic'),
  preferredSchedule: z.string().optional(),
});

export const declineRequestSchema = z.object({
  reason: z.string().max(500).optional(),
});

export const createSessionSchema = z.object({
  title: z.string().min(3, 'Session title is required').trim(),
  agenda: z.string().optional(),
  scheduledAt: z.string().datetime({ message: 'Valid ISO date time required' }),
  durationMinutes: z.number().int().min(15).max(180).default(45),
  meetingUrl: z.string().url('Valid URL required').optional().or(z.literal('')),
});

export const updateSessionStatusSchema = z.object({
  status: z.enum([SessionStatus.COMPLETED, SessionStatus.CANCELLED, SessionStatus.RESCHEDULED]),
  cancellationReason: z.string().optional(),
  newScheduledAt: z.string().datetime().optional(),
});

export const sessionNotesSchema = z.object({
  notes: z.string().trim(),
});

export const createGoalSchema = z.object({
  title: z.string().min(3).trim(),
  description: z.string().optional(),
  targetDate: z.string().datetime().optional(),
});

export const updateGoalStatusSchema = z.object({
  status: z.enum([GoalStatus.IN_PROGRESS, GoalStatus.COMPLETED, GoalStatus.CANCELLED]),
});

export const createActionItemSchema = z.object({
  goalId: z.string().optional(),
  title: z.string().min(2).trim(),
  description: z.string().optional(),
  assignedTo: z.string().min(1),
  dueDate: z.string().datetime().optional(),
});

export const updateActionItemStatusSchema = z.object({
  status: z.enum([ActionItemStatus.PENDING, ActionItemStatus.COMPLETED]),
});

export const submitFeedbackSchema = z.object({
  sessionId: z.string().optional(),
  overallRating: z.number().int().min(1).max(5),
  communicationRating: z.number().int().min(1).max(5),
  usefulnessRating: z.number().int().min(1).max(5),
  goalProgressRating: z.number().int().min(1).max(5),
  comments: z.string().max(2000).optional(),
  isPrivate: z.boolean().default(false),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(3000).trim(),
});

export const updateMatchingWeightsSchema = z.object({
  careerGoalsWeight: z.number().min(0).max(1),
  skillsWeight: z.number().min(0).max(1),
  industryWeight: z.number().min(0).max(1),
  targetRoleWeight: z.number().min(0).max(1),
  availabilityWeight: z.number().min(0).max(1),
});
