import { z } from 'zod';
import { MentoringStatus } from '../types';

export const updateStudentProfileSchema = z.object({
  degree: z.string().min(2).optional(),
  department: z.string().min(2).optional(),
  academicYear: z.string().min(1).optional(),
  currentSemester: z.number().int().min(1).max(12).optional(),
  skills: z.array(z.string()).optional(),
  areasOfInterest: z.array(z.string()).optional(),
  targetIndustries: z.array(z.string()).optional(),
  targetJobRoles: z.array(z.string()).optional(),
  careerGoals: z.array(z.string()).optional(),
  preferredMentoringTopics: z.array(z.string()).optional(),
  preferredMentoringFormat: z.enum(['REMOTE', 'HYBRID', 'IN_PERSON']).optional(),
  experienceBio: z.string().optional(),
});

export const updateAlumniProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  currentRole: z.string().min(2).optional(),
  currentCompany: z.string().min(2).optional(),
  industry: z.string().min(2).optional(),
  yearsOfExperience: z.number().min(0).optional(),
  bio: z.string().min(20).optional(),
  skills: z.array(z.string()).optional(),
  expertiseTags: z.array(z.string()).optional(),
  mentoringTopics: z.array(z.string()).optional(),
  preferredStudentInterests: z.array(z.string()).optional(),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  portfolioUrl: z.string().url().optional().or(z.literal('')),
});

export const updateCapacitySchema = z.object({
  maxConcurrentMentees: z.number().int().min(1).max(10),
  mentoringStatus: z.enum([MentoringStatus.AVAILABLE, MentoringStatus.PAUSED]),
});

export const updateAvailabilitySchema = z.object({
  availabilityWindows: z.array(
    z.object({
      dayOfWeek: z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']),
      startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Format HH:MM required'),
      endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Format HH:MM required'),
      timezone: z.string().default('UTC'),
    })
  ),
});
