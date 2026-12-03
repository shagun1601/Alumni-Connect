import { z } from 'zod';
import { UserRole } from '../types';

export const registerStudentSchema = z.object({
  email: z.string().email('Valid email address is required').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').trim(),
  phoneNumber: z.string().optional(),
  degree: z.string().min(2, 'Degree is required').trim(),
  department: z.string().min(2, 'Department is required').trim(),
  academicYear: z.string().min(1, 'Academic year is required').trim(),
  currentSemester: z.number().int().min(1).max(12),
  skills: z.array(z.string()).default([]),
  areasOfInterest: z.array(z.string()).default([]),
  targetIndustries: z.array(z.string()).default([]),
  targetJobRoles: z.array(z.string()).default([]),
  careerGoals: z.array(z.string()).default([]),
  preferredMentoringTopics: z.array(z.string()).default([]),
  preferredMentoringFormat: z.enum(['REMOTE', 'HYBRID', 'IN_PERSON']).default('REMOTE'),
});

export const registerAlumniSchema = z.object({
  email: z.string().email('Valid institutional or personal email address is required').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').trim(),
  phoneNumber: z.string().optional(),
  graduationYear: z.number().int().min(1950).max(2030),
  degree: z.string().min(2, 'Degree is required').trim(),
  department: z.string().min(2, 'Department is required').trim(),
  currentRole: z.string().min(2, 'Current role is required').trim(),
  currentCompany: z.string().min(2, 'Company is required').trim(),
  industry: z.string().min(2, 'Industry is required').trim(),
  yearsOfExperience: z.number().min(0),
  bio: z.string().min(20, 'Please provide a bio of at least 20 characters').trim(),
  skills: z.array(z.string()).min(1, 'Please specify at least one skill'),
  expertiseTags: z.array(z.string()).default([]),
  mentoringTopics: z.array(z.string()).min(1, 'Please specify at least one mentoring topic'),
  preferredStudentInterests: z.array(z.string()).default([]),
  maxConcurrentMentees: z.number().int().min(1).max(10).default(3),
  institutionalId: z.string().min(2, 'Institutional ID / Roll Number is required for verification').trim(),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  portfolioUrl: z.string().url().optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});
