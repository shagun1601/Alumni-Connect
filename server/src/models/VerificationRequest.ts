import mongoose, { Schema, Document } from 'mongoose';
import { VerificationStatus } from '../types';

export interface IVerificationRequest extends Document {
  alumnusProfileId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  fullName: string;
  institutionalId: string;
  degree: string;
  department: string;
  graduationYear: number;
  currentCompany: string;
  currentRole: string;
  documentNote?: string;
  status: VerificationStatus;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewDecisionReason?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const VerificationRequestSchema = new Schema<IVerificationRequest>(
  {
    alumnusProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'AlumnusProfile',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    institutionalId: {
      type: String,
      required: true,
      trim: true,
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
    },
    graduationYear: {
      type: Number,
      required: true,
    },
    currentCompany: {
      type: String,
      required: true,
      trim: true,
    },
    currentRole: {
      type: String,
      required: true,
      trim: true,
    },
    documentNote: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.PENDING,
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewDecisionReason: {
      type: String,
      trim: true,
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const VerificationRequestModel = mongoose.model<IVerificationRequest>('VerificationRequest', VerificationRequestSchema);
