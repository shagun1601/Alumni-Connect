import mongoose, { Schema, Document } from 'mongoose';
import { GoalStatus, ActionItemStatus } from '../types';

export interface IGoal extends Document {
  mentorshipId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  targetDate?: Date;
  status: GoalStatus;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GoalSchema = new Schema<IGoal>(
  {
    mentorshipId: {
      type: Schema.Types.ObjectId,
      ref: 'Mentorship',
      required: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    targetDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(GoalStatus),
      default: GoalStatus.IN_PROGRESS,
      index: true,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const GoalModel = mongoose.model<IGoal>('Goal', GoalSchema);

export interface IActionItem extends Document {
  goalId?: mongoose.Types.ObjectId;
  mentorshipId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  assignedTo: mongoose.Types.ObjectId;
  dueDate?: Date;
  status: ActionItemStatus;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ActionItemSchema = new Schema<IActionItem>(
  {
    goalId: {
      type: Schema.Types.ObjectId,
      ref: 'Goal',
      index: true,
    },
    mentorshipId: {
      type: Schema.Types.ObjectId,
      ref: 'Mentorship',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dueDate: {
      type: Date,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(ActionItemStatus),
      default: ActionItemStatus.PENDING,
      index: true,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const ActionItemModel = mongoose.model<IActionItem>('ActionItem', ActionItemSchema);
