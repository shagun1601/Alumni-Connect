import mongoose from 'mongoose';
import { FeedbackModel } from '../models/Feedback';
import { MentorshipModel } from '../models/Mentorship';
import { UserRole } from '../types';
import { BadRequestError, NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';

export class FeedbackService {
  public static async submitFeedback(
    userId: string,
    userRole: UserRole,
    mentorshipId: string,
    data: {
      sessionId?: string;
      overallRating: number;
      communicationRating: number;
      usefulnessRating: number;
      goalProgressRating: number;
      comments?: string;
      isPrivate?: boolean;
    }
  ) {
    const mentorship = await MentorshipModel.findById(mentorshipId);
    if (!mentorship) {
      throw new NotFoundError('Mentorship not found.');
    }

    const isStudent = mentorship.studentUserId.toString() === userId;
    const isMentor = mentorship.mentorUserId.toString() === userId;

    if (!isStudent && !isMentor) {
      throw new ForbiddenError('You are not authorized to submit feedback for this mentorship.');
    }

    // Check duplicate feedback
    const existing = await FeedbackModel.findOne({
      mentorshipId,
      sessionId: data.sessionId ? new mongoose.Types.ObjectId(data.sessionId) : { $exists: false },
      submittedBy: userId,
    });

    if (existing) {
      throw new ConflictError('Feedback has already been submitted for this session or mentorship.');
    }

    const feedback = await FeedbackModel.create({
      mentorshipId: mentorship._id,
      sessionId: data.sessionId ? new mongoose.Types.ObjectId(data.sessionId) : undefined,
      submittedBy: userId,
      reviewerRole: userRole,
      overallRating: data.overallRating,
      communicationRating: data.communicationRating,
      usefulnessRating: data.usefulnessRating,
      goalProgressRating: data.goalProgressRating,
      comments: data.comments,
      isPrivate: data.isPrivate || false,
    });

    return feedback;
  }

  public static async getFeedbackForMentorship(mentorshipId: string, userId: string, userRole: UserRole) {
    const mentorship = await MentorshipModel.findById(mentorshipId);
    if (!mentorship) {
      throw new NotFoundError('Mentorship not found.');
    }

    const isParticipant = mentorship.studentUserId.toString() === userId || mentorship.mentorUserId.toString() === userId;
    const isOfficerOrAdmin = userRole === UserRole.ADMIN || userRole === UserRole.ALUMNI_OFFICER || userRole === UserRole.PLACEMENT_OFFICER;

    if (!isParticipant && !isOfficerOrAdmin) {
      throw new ForbiddenError('Access denied.');
    }

    // If participant, exclude private feedback from other participant
    const query: any = { mentorshipId };
    if (!isOfficerOrAdmin) {
      query.$or = [
        { submittedBy: userId },
        { isPrivate: false },
      ];
    }

    return FeedbackModel.find(query).sort({ createdAt: -1 });
  }
}
