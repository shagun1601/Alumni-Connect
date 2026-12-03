import mongoose, { Schema, Document } from 'mongoose';
import { MentoringStatus, VerificationStatus } from '../types';

export interface IAvailabilityWindow {
  dayOfWeek: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  startTime: string; // "18:00"
  endTime: string;   // "20:00"
  timezone?: string;
}

export interface IAlumnusProfile extends Document {
  userId: mongoose.Types.ObjectId;
  fullName: string;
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
  availabilityWindows: IAvailabilityWindow[];
  mentoringStatus: MentoringStatus;
  isVerified: boolean;
  verificationStatus: VerificationStatus;
  institutionalId?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  verificationNotes?: string;
  verifiedAt?: Date;
  verifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilityWindowSchema = new Schema<IAvailabilityWindow>(
  {
    dayOfWeek: {
      type: String,
      enum: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
  },
  { _id: false }
);

const AlumnusProfileSchema = new Schema<IAlumnusProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    graduationYear: {
      type: Number,
      required: true,
      min: 1950,
      max: 2030,
      index: true,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    currentRole: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    currentCompany: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    industry: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    yearsOfExperience: {
      type: Number,
      required: true,
      min: 0,
      default: 1,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    expertiseTags: {
      type: [String],
      default: [],
      index: true,
    },
    mentoringTopics: {
      type: [String],
      default: [],
      index: true,
    },
    preferredStudentInterests: {
      type: [String],
      default: [],
    },
    maxConcurrentMentees: {
      type: Number,
      required: true,
      default: 3,
      min: 1,
      max: 10,
    },
    currentMenteesCount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      index: true,
    },
    availabilityWindows: {
      type: [AvailabilityWindowSchema],
      default: [],
    },
    mentoringStatus: {
      type: String,
      enum: Object.values(MentoringStatus),
      default: MentoringStatus.AVAILABLE,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.UNSUBMITTED,
      index: true,
    },
    institutionalId: {
      type: String,
      trim: true,
      sparse: true,
    },
    linkedinUrl: {
      type: String,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      trim: true,
    },
    verificationNotes: {
      type: String,
      trim: true,
    },
    verifiedAt: {
      type: Date,
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for matching engine queries
AlumnusProfileSchema.index({ isVerified: 1, mentoringStatus: 1, currentMenteesCount: 1, maxConcurrentMentees: 1 });

export const AlumnusProfileModel = mongoose.model<IAlumnusProfile>('AlumnusProfile', AlumnusProfileSchema);
