import mongoose, { Schema, Document } from 'mongoose';
import { RequestStatus } from '../types';

export interface IMentorshipRequest extends Document {
  studentUserId: mongoose.Types.ObjectId;
  studentProfileId: mongoose.Types.ObjectId;
  mentorProfileId: mongoose.Types.ObjectId;
  mentorUserId: mongoose.Types.ObjectId;
  objective: string;
  targetTopics: string[];
  preferredSchedule?: string;
  status: RequestStatus;
  declineReason?: string;
  expiresAt: Date;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MentorshipRequestSchema = new Schema<IMentorshipRequest>(
  {
    studentUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    studentProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true,
    },
    mentorProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'AlumnusProfile',
      required: true,
      index: true,
    },
    mentorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    objective: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
    },
    targetTopics: {
      type: [String],
      default: [],
    },
    preferredSchedule: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(RequestStatus),
      default: RequestStatus.PENDING,
      index: true,
    },
    declineReason: {
      type: String,
      trim: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast lookup and expiry checks
MentorshipRequestSchema.index({ status: 1, expiresAt: 1 });
MentorshipRequestSchema.index({ studentUserId: 1, mentorProfileId: 1, status: 1 });

export const MentorshipRequestModel = mongoose.model<IMentorshipRequest>('MentorshipRequest', MentorshipRequestSchema);
