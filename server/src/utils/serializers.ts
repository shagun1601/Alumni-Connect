import { UserRole } from '../types';

export interface PublicMentorDTO {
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
  mentoringStatus: string;
  isVerified: boolean;
  linkedinUrl?: string;
  portfolioUrl?: string;
  // NEVER include email or phoneNumber
}

export interface MentorSelfDTO extends PublicMentorDTO {
  email: string;
  phoneNumber?: string;
  institutionalId?: string;
  verificationStatus: string;
}

export interface OfficerMentorDTO extends MentorSelfDTO {
  verificationNotes?: string;
  verifiedAt?: Date;
  verifiedBy?: string;
}

/**
 * Serializes an alumnus profile ensuring zero leakage of private contact data to students
 */
export function serializeMentorProfile(mentor: any, viewerRole?: UserRole, viewerUserId?: string): PublicMentorDTO | MentorSelfDTO | OfficerMentorDTO {
  if (!mentor) return null as any;

  const doc = mentor.toObject ? mentor.toObject() : { ...mentor };
  const mentorUserId = doc.userId?._id ? doc.userId._id.toString() : (doc.userId ? doc.userId.toString() : '');
  const userDoc = doc.userId && typeof doc.userId === 'object' ? doc.userId : null;

  const publicData: PublicMentorDTO = {
    id: doc._id?.toString() || doc.id,
    userId: mentorUserId,
    fullName: doc.fullName || userDoc?.fullName || 'Alumnus Mentor',
    profilePictureUrl: doc.profilePictureUrl || userDoc?.profilePictureUrl,
    graduationYear: doc.graduationYear,
    degree: doc.degree,
    department: doc.department,
    currentRole: doc.currentRole,
    currentCompany: doc.currentCompany,
    industry: doc.industry,
    yearsOfExperience: doc.yearsOfExperience,
    bio: doc.bio,
    skills: Array.isArray(doc.skills) ? doc.skills : [],
    expertiseTags: Array.isArray(doc.expertiseTags) ? doc.expertiseTags : [],
    mentoringTopics: Array.isArray(doc.mentoringTopics) ? doc.mentoringTopics : [],
    preferredStudentInterests: Array.isArray(doc.preferredStudentInterests) ? doc.preferredStudentInterests : [],
    maxConcurrentMentees: doc.maxConcurrentMentees || 3,
    currentMenteesCount: doc.currentMenteesCount || 0,
    availableCapacity: Math.max(0, (doc.maxConcurrentMentees || 3) - (doc.currentMenteesCount || 0)),
    availabilityWindows: Array.isArray(doc.availabilityWindows) ? doc.availabilityWindows : [],
    mentoringStatus: doc.mentoringStatus,
    isVerified: doc.isVerified ?? false,
    linkedinUrl: doc.linkedinUrl,
    portfolioUrl: doc.portfolioUrl,
  };

  // If viewer is an Officer or Admin, they can view verification data and contact for institutional purposes
  if (viewerRole === UserRole.ADMIN || viewerRole === UserRole.ALUMNI_OFFICER) {
    return {
      ...publicData,
      email: userDoc?.email || doc.email,
      phoneNumber: userDoc?.phoneNumber || doc.phoneNumber,
      institutionalId: doc.institutionalId,
      verificationStatus: doc.verificationStatus,
      verificationNotes: doc.verificationNotes,
      verifiedAt: doc.verifiedAt,
      verifiedBy: doc.verifiedBy,
    };
  }

  // If viewer is the mentor themselves, they can view their own contact details
  if (viewerUserId && viewerUserId === mentorUserId) {
    return {
      ...publicData,
      email: userDoc?.email || doc.email,
      phoneNumber: userDoc?.phoneNumber || doc.phoneNumber,
      institutionalId: doc.institutionalId,
      verificationStatus: doc.verificationStatus,
    };
  }

  // FOR STUDENTS AND PLACEMENT OFFICERS: ALWAYS return the sanitized PublicMentorDTO with zero email/phone fields
  return publicData;
}

/**
 * Sanitizes an array of mentor profiles
 */
export function serializeMentorList(mentors: any[], viewerRole?: UserRole, viewerUserId?: string): PublicMentorDTO[] {
  return mentors.map(m => serializeMentorProfile(m, viewerRole, viewerUserId) as PublicMentorDTO);
}

/**
 * Strips sensitive alumni information from nested request or mentorship objects when accessed by students
 */
export function sanitizeMentorshipForStudent(mentorship: any): any {
  if (!mentorship) return null;
  const doc = mentorship.toObject ? mentorship.toObject() : JSON.parse(JSON.stringify(mentorship));

  const stripContactFields = (target: any) => {
    if (!target || typeof target !== 'object') return;
    delete target.email;
    delete target.phoneNumber;
    delete target.institutionalId;
    delete target.passwordHash;
    delete target.verificationNotes;
    delete target.verifiedAt;
    delete target.verifiedBy;
  };

  stripContactFields(doc.mentorId);
  stripContactFields(doc.mentorId?.userId);
  stripContactFields(doc.mentorUserId);
  stripContactFields(doc.mentorProfileId);
  stripContactFields(doc.mentorProfileId?.userId);

  return doc;
}
