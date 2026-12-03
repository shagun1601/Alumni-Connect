import mongoose, { Schema, Document } from 'mongoose';

export interface IStudentProfile extends Document {
  userId: mongoose.Types.ObjectId;
  degree: string;
  department: string;
  academicYear: string; // e.g. "3rd Year" or "2026"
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
  createdAt: Date;
  updatedAt: Date;
}

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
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
    academicYear: {
      type: String,
      required: true,
      trim: true,
    },
    currentSemester: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    areasOfInterest: {
      type: [String],
      default: [],
      index: true,
    },
    targetIndustries: {
      type: [String],
      default: [],
      index: true,
    },
    targetJobRoles: {
      type: [String],
      default: [],
      index: true,
    },
    careerGoals: {
      type: [String],
      default: [],
    },
    preferredMentoringTopics: {
      type: [String],
      default: [],
      index: true,
    },
    preferredMentoringFormat: {
      type: String,
      enum: ['REMOTE', 'HYBRID', 'IN_PERSON'],
      default: 'REMOTE',
    },
    experienceBio: {
      type: String,
      trim: true,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const StudentProfileModel = mongoose.model<IStudentProfile>('StudentProfile', StudentProfileSchema);
