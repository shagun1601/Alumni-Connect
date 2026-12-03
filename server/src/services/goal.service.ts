import mongoose from 'mongoose';
import { GoalModel } from '../models/Goal';
import { ActionItemModel } from '../models/Goal';
import { MentorshipModel } from '../models/Mentorship';
import { NotificationModel } from '../models/Notification';
import { GoalStatus, ActionItemStatus } from '../types';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class GoalService {
  /**
   * Helper to verify participant access to mentorship
   */
  public static async verifyMentorshipParticipant(mentorshipId: string, userId: string) {
    const mentorship = await MentorshipModel.findById(mentorshipId);
    if (!mentorship) {
      throw new NotFoundError('Mentorship not found.');
    }
    const isStudent = mentorship.studentUserId.toString() === userId;
    const isMentor = mentorship.mentorUserId.toString() === userId;

    if (!isStudent && !isMentor) {
      throw new ForbiddenError('You are not authorized to view or edit this mentorship.');
    }

    return mentorship;
  }

  public static async getGoals(mentorshipId: string, userId: string) {
    await this.verifyMentorshipParticipant(mentorshipId, userId);
    const goals = await GoalModel.find({ mentorshipId }).sort({ createdAt: -1 }).lean();
    const actionItems = await ActionItemModel.find({ mentorshipId }).sort({ dueDate: 1 }).lean();

    return goals.map(g => ({
      ...g,
      actionItems: actionItems.filter(ai => ai.goalId?.toString() === g._id.toString()),
    }));
  }

  public static async createGoal(mentorshipId: string, userId: string, data: { title: string; description?: string; targetDate?: string }) {
    const mentorship = await this.verifyMentorshipParticipant(mentorshipId, userId);

    const goal = await GoalModel.create({
      mentorshipId: mentorship._id,
      createdBy: userId,
      title: data.title,
      description: data.description,
      targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
      status: GoalStatus.IN_PROGRESS,
    });

    mentorship.lastActivityAt = new Date();
    await mentorship.save();

    return goal;
  }

  public static async updateGoalStatus(goalId: string, userId: string, status: GoalStatus) {
    const goal = await GoalModel.findById(goalId);
    if (!goal) {
      throw new NotFoundError('Goal not found.');
    }

    await this.verifyMentorshipParticipant(goal.mentorshipId.toString(), userId);

    goal.status = status;
    if (status === GoalStatus.COMPLETED) {
      goal.completedAt = new Date();
    }
    await goal.save();

    return goal;
  }

  public static async createActionItem(mentorshipId: string, userId: string, data: {
    goalId?: string;
    title: string;
    description?: string;
    assignedTo: string;
    dueDate?: string;
  }) {
    const mentorship = await this.verifyMentorshipParticipant(mentorshipId, userId);

    const actionItem = await ActionItemModel.create({
      goalId: data.goalId ? new mongoose.Types.ObjectId(data.goalId) : undefined,
      mentorshipId: mentorship._id,
      title: data.title,
      description: data.description,
      assignedTo: new mongoose.Types.ObjectId(data.assignedTo),
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      status: ActionItemStatus.PENDING,
    });

    mentorship.lastActivityAt = new Date();
    await mentorship.save();

    return actionItem;
  }

  public static async updateActionItemStatus(itemId: string, userId: string, status: ActionItemStatus) {
    const item = await ActionItemModel.findById(itemId);
    if (!item) {
      throw new NotFoundError('Action item not found.');
    }

    await this.verifyMentorshipParticipant(item.mentorshipId.toString(), userId);

    item.status = status;
    if (status === ActionItemStatus.COMPLETED) {
      item.completedAt = new Date();
    }
    await item.save();

    return item;
  }
}
