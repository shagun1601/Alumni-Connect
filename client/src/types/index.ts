export type UserRole = 'STUDENT' | 'ALUMNI_MENTOR' | 'ALUMNI_OFFICER' | 'PLACEMENT_OFFICER' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED';
export type VerificationStatus = 'UNSUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type MentoringStatus = 'AVAILABLE' | 'FULL' | 'PAUSED';
export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED' | 'CANCELLED';
export type SessionStatus = 'PROPOSED' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
export type EngagementHealth = 'HEALTHY' | 'NEEDS_ATTENTION' | 'INACTIVE';
export type GoalStatus = 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type ActionItemStatus = 'PENDING' | 'COMPLETED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phoneNumber?: string;
  profilePictureUrl?: string;
  status?: AccountStatus;
  isVerifiedAlumni?: boolean;
}

export interface Mentor {
  id: string;
  userId: string;
  fullName: string;
  profilePictureUrl?: string;
  graduationYear: number;
  degree: string;
  department: string;
  currentRole: string;
  currentCompany: string;
  industry: string;
  yearsOfExperience: number;
  bio: string;
  skills: string[];
  expertiseTags: string[];
  mentoringTopics: string[];
  preferredStudentInterests: string[];
  maxConcurrentMentees: number;
  currentMenteesCount: number;
  availableCapacity: number;
  availabilityWindows: Array<{
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    timezone?: string;
  }>;
  mentoringStatus: MentoringStatus;
  isVerified: boolean;
  linkedinUrl?: string;
  portfolioUrl?: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  degree: string;
  department: string;
  academicYear: string;
  currentSemester: number;
  skills: string[];
  areasOfInterest: string[];
  targetIndustries: string[];
  targetJobRoles: string[];
  careerGoals: string[];
  preferredMentoringTopics: string[];
  preferredMentoringFormat: 'REMOTE' | 'HYBRID' | 'IN_PERSON';
  experienceBio?: string;
  isProfileComplete: boolean;
}

export interface MatchRecommendation {
  mentor: Mentor;
  score: number;
  breakdown: {
    careerGoalsScore: number;
    skillsScore: number;
    industryScore: number;
    targetRoleScore: number;
    availabilityScore: number;
  };
  explanation: string;
  matchedSkills: string[];
  matchedTopics: string[];
}

export interface MentorshipRequest {
  _id: string;
  studentUserId: any;
  studentProfileId?: any;
  mentorProfileId?: any;
  mentorUserId?: any;
  objective: string;
  targetTopics: string[];
  preferredSchedule?: string;
  status: RequestStatus;
  declineReason?: string;
  expiresAt: string;
  respondedAt?: string;
  createdAt: string;
}

export interface Mentorship {
  _id: string;
  studentUserId: any;
  mentorUserId: any;
  mentorProfileId?: Mentor;
  studentProfileId?: StudentProfile;
  requestId?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'TERMINATED';
  startDate: string;
  endDate?: string;
  lastActivityAt: string;
  engagementHealth: EngagementHealth;
  healthNotes?: string;
  completionSummary?: string;
}

export interface Session {
  _id: string;
  mentorshipId: string;
  studentUserId: string;
  mentorUserId: string;
  title: string;
  agenda?: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingUrl?: string;
  status: SessionStatus;
  mentorNotes?: string;
  studentNotes?: string;
  cancellationReason?: string;
}

export interface Goal {
  _id: string;
  mentorshipId: string;
  createdBy: string;
  title: string;
  description?: string;
  targetDate?: string;
  status: GoalStatus;
  actionItems?: ActionItem[];
}

export interface ActionItem {
  _id: string;
  goalId?: string;
  mentorshipId: string;
  title: string;
  description?: string;
  assignedTo: string;
  dueDate?: string;
  status: ActionItemStatus;
}

export interface Message {
  _id: string;
  mentorshipId: string;
  senderId: any;
  senderRole: UserRole;
  content: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  recipientId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ProgrammeAnalytics {
  overview: {
    totalStudents: number;
    totalAlumni: number;
    verifiedMentors: number;
    pendingVerifications: number;
    activeMentorships: number;
    pendingRequests: number;
  };
  rates: {
    acceptanceRate: number;
    expiredRate: number;
    capacityUtilization: number;
    sessionCompletionRate: number;
    goalCompletionRate: number;
  };
  capacity: {
    totalSlots: number;
    usedSlots: number;
    availableSlots: number;
  };
  engagementHealth: Record<string, number>;
  satisfaction: {
    studentRating: number;
    mentorRating: number;
  };
  totals: {
    totalRequests: number;
    acceptedRequests: number;
    declinedRequests: number;
    expiredRequests: number;
    totalSessions: number;
    completedSessions: number;
    totalGoals: number;
    completedGoals: number;
  };
}
