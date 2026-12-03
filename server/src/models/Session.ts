import mongoose, { Schema, Document } from 'mongoose';
import { SessionStatus } from '../types';

export interface ISession extends Document {
  mentorshipId: mongoose.Types.ObjectId;
  studentUserId: mongoose.Types.ObjectId;
  mentorUserId: mongoose.Types.ObjectId;
  title: string;
  agenda?: string;
  scheduledAt: Date;
  durationMinutes: number;
  meetingUrl?: string;
  status: SessionStatus;
  mentorNotes?: string;
  studentNotes?: string;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    mentorshipId: {
      type: Schema.Types.ObjectId,
      ref: 'Mentorship',
      required: true,
      index: true,
    },
    studentUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mentorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    agenda: {
      type: String,
      trim: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
      index: true,
    },
    durationMinutes: {
      type: Number,
      default: 45,
      min: 15,
      max: 180,
    },
    meetingUrl: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(SessionStatus),
      default: SessionStatus.SCHEDULED,
      index: true,
    },
    mentorNotes: {
      type: String,
      trim: true,
    },
    studentNotes: {
      type: String,
      trim: true,
    },
    cancellationReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for conflict detection and calendar queries
SessionSchema.index({ mentorUserId: 1, scheduledAt: 1, status: 1 });
SessionSchema.index({ studentUserId: 1, scheduledAt: 1, status: 1 });

export const SessionModel = mongoose.model<ISession>('Session', SessionSchema);
