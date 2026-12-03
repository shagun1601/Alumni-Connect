import mongoose, { Schema, Document } from 'mongoose';
import { EngagementHealth } from '../types';

export interface IMentorship extends Document {
  studentUserId: mongoose.Types.ObjectId;
  studentProfileId: mongoose.Types.ObjectId;
  mentorUserId: mongoose.Types.ObjectId;
  mentorProfileId: mongoose.Types.ObjectId;
  requestId: mongoose.Types.ObjectId;
  status: 'ACTIVE' | 'COMPLETED' | 'TERMINATED';
  startDate: Date;
  endDate?: Date;
  lastActivityAt: Date;
  engagementHealth: EngagementHealth;
  healthNotes?: string;
  completionSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MentorshipSchema = new Schema<IMentorship>(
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
    mentorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mentorProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'AlumnusProfile',
      required: true,
      index: true,
    },
    requestId: {
      type: Schema.Types.ObjectId,
      ref: 'MentorshipRequest',
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'COMPLETED', 'TERMINATED'],
      default: 'ACTIVE',
      index: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    engagementHealth: {
      type: String,
      enum: Object.values(EngagementHealth),
      default: EngagementHealth.HEALTHY,
      index: true,
    },
    healthNotes: {
      type: String,
      trim: true,
    },
    completionSummary: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

MentorshipSchema.index({ studentUserId: 1, mentorUserId: 1, status: 1 });

export const MentorshipModel = mongoose.model<IMentorship>('Mentorship', MentorshipSchema);
