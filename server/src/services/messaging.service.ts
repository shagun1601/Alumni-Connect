import mongoose from 'mongoose';
import { MessageModel } from '../models/Message';
import { MentorshipModel } from '../models/Mentorship';
import { UserRole } from '../types';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class MessagingService {
  /**
   * Sends a message within an authorized mentorship conversation
   */
  public static async sendMessage(mentorshipId: string, userId: string, userRole: UserRole, content: string) {
    const mentorship = await MentorshipModel.findById(mentorshipId);
    if (!mentorship) {
      throw new NotFoundError('Mentorship conversation not found.');
    }

    const isStudent = mentorship.studentUserId.toString() === userId;
    const isMentor = mentorship.mentorUserId.toString() === userId;

    if (!isStudent && !isMentor) {
      throw new ForbiddenError('You are not authorized to send messages in this conversation.');
    }

    const message = await MessageModel.create({
      mentorshipId: mentorship._id,
      senderId: new mongoose.Types.ObjectId(userId),
      senderRole: userRole,
      content,
      readBy: [new mongoose.Types.ObjectId(userId)],
    });

    mentorship.lastActivityAt = new Date();
    await mentorship.save();

    return message;
  }

  /**
   * Retrieves messages for a mentorship with pagination
   */
  public static async getMessages(mentorshipId: string, userId: string, limit = 50, beforeTimestamp?: string) {
    const mentorship = await MentorshipModel.findById(mentorshipId);
    if (!mentorship) {
      throw new NotFoundError('Mentorship conversation not found.');
    }

    const isStudent = mentorship.studentUserId.toString() === userId;
    const isMentor = mentorship.mentorUserId.toString() === userId;

    if (!isStudent && !isMentor) {
      throw new ForbiddenError('Access denied.');
    }

    const query: any = { mentorshipId };
    if (beforeTimestamp) {
      query.createdAt = { $lt: new Date(beforeTimestamp) };
    }

    const messages = await MessageModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('senderId', 'fullName profilePictureUrl')
      .lean();

    // Mark unread messages as read
    await MessageModel.updateMany(
      { mentorshipId, senderId: { $ne: new mongoose.Types.ObjectId(userId) }, readBy: { $ne: new mongoose.Types.ObjectId(userId) } },
      { $addToSet: { readBy: new mongoose.Types.ObjectId(userId) } }
    );

    return messages.reverse();
  }
}
