import { Request } from 'express';

export enum UserRole {
  STUDENT = 'STUDENT',
  ALUMNI_MENTOR = 'ALUMNI_MENTOR',
  ALUMNI_OFFICER = 'ALUMNI_OFFICER',
  PLACEMENT_OFFICER = 'PLACEMENT_OFFICER',
  ADMIN = 'ADMIN',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  SUSPENDED = 'SUSPENDED',
}

export enum VerificationStatus {
  UNSUBMITTED = 'UNSUBMITTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum MentoringStatus {
  AVAILABLE = 'AVAILABLE',
  FULL = 'FULL',
  PAUSED = 'PAUSED',
}

export enum RequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

export enum SessionStatus {
  PROPOSED = 'PROPOSED',
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RESCHEDULED = 'RESCHEDULED',
}

export enum EngagementHealth {
  HEALTHY = 'HEALTHY',
  NEEDS_ATTENTION = 'NEEDS_ATTENTION',
  INACTIVE = 'INACTIVE',
}

export enum GoalStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ActionItemStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}

export interface AuthUserPayload {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  isVerifiedAlumni?: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}
