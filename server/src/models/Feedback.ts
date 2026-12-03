import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '../types';

export interface IFeedback extends Document {
  mentorshipId: mongoose.Types.ObjectId;
  sessionId?: mongoose.Types.ObjectId;
  submittedBy: mongoose.Types.ObjectId;
  reviewerRole: UserRole;
  overallRating: number;
  communicationRating: number;
  usefulnessRating: number;
  goalProgressRating: number;
  comments?: string;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    mentorshipId: {
      type: Schema.Types.ObjectId,
      ref: 'Mentorship',
      required: true,
      index: true,
    },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      index: true,
    },
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reviewerRole: {
      type: String,
      enum: [UserRole.STUDENT, UserRole.ALUMNI_MENTOR],
      required: true,
    },
    overallRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    communicationRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    usefulnessRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    goalProgressRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comments: {
      type: String,
      trim: true,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate feedback submissions from same user for same session or general mentorship
FeedbackSchema.index({ mentorshipId: 1, sessionId: 1, submittedBy: 1 }, { unique: true });

export const FeedbackModel = mongoose.model<IFeedback>('Feedback', FeedbackSchema);
