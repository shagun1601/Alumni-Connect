import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, UserRole } from '../types';
import { MentorshipModel } from '../models/Mentorship';
import { SessionModel } from '../models/Session';
import { SessionService } from '../services/session.service';
import { GoalService } from '../services/goal.service';
import { FeedbackService } from '../services/feedback.service';
import { MessagingService } from '../services/messaging.service';
import {
  createSessionSchema,
  updateSessionStatusSchema,
  sessionNotesSchema,
  createGoalSchema,
  updateGoalStatusSchema,
  createActionItemSchema,
  updateActionItemStatusSchema,
  submitFeedbackSchema,
  sendMessageSchema,
} from '../validators/allOther.validator';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { sanitizeMentorshipForStudent } from '../utils/serializers';

export class MentorshipController {
  public static async getMyMentorships(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status } = req.query;
      const query: any = {};
      if (status) query.status = status;

      if (req.user!.role === UserRole.STUDENT) {
        query.studentUserId = req.user!.userId;
      } else if (req.user!.role === UserRole.ALUMNI_MENTOR) {
        query.mentorUserId = req.user!.userId;
      }

      const mentorships = await MentorshipModel.find(query)
        .populate('studentUserId', 'fullName profilePictureUrl')
        .populate('mentorUserId', 'fullName profilePictureUrl')
        .populate('mentorProfileId')
        .populate('studentProfileId')
        .sort({ updatedAt: -1 })
        .lean();

      const result = req.user!.role === UserRole.STUDENT
        ? mentorships.map(m => sanitizeMentorshipForStudent(m))
        : mentorships;

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getMentorshipById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const mentorship = await MentorshipModel.findById(id)
        .populate('studentUserId', 'fullName profilePictureUrl')
        .populate('mentorUserId', 'fullName profilePictureUrl')
        .populate('mentorProfileId')
        .populate('studentProfileId')
        .lean();

      if (!mentorship) {
        throw new NotFoundError('Mentorship not found.');
      }

      const isStudent = mentorship.studentUserId?._id?.toString() === req.user!.userId;
      const isMentor = mentorship.mentorUserId?._id?.toString() === req.user!.userId;
      const isStaff = req.user!.role === UserRole.ADMIN || req.user!.role === UserRole.ALUMNI_OFFICER || req.user!.role === UserRole.PLACEMENT_OFFICER;

      if (!isStudent && !isMentor && !isStaff) {
        throw new ForbiddenError('Access denied.');
      }

      const result = isStudent ? sanitizeMentorshipForStudent(mentorship) : mentorship;

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // --- SESSIONS ---
  public static async createSession(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validated = createSessionSchema.parse(req.body);
      const session = await SessionService.createSession(req.user!.userId, req.user!.role, id, validated);

      res.status(201).json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }

  private static async assertSessionParticipant(sessionId: string, userId: string) {
    const session = await SessionModel.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Session not found.');
    }
    const isStudent = session.studentUserId.toString() === userId;
    const isMentor = session.mentorUserId.toString() === userId;
    if (!isStudent && !isMentor) {
      throw new ForbiddenError('You are not a participant in this session.');
    }
    return { session, isStudent, isMentor };
  }

  private static sanitizeSessionNotes(session: any, role: UserRole) {
    const doc = session.toObject ? session.toObject() : { ...session };
    if (role === UserRole.STUDENT) {
      delete doc.mentorNotes;
    } else if (role === UserRole.ALUMNI_MENTOR) {
      delete doc.studentNotes;
    }
    return doc;
  }

  public static async getSessions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const mentorship = await MentorshipModel.findById(id).lean();
      if (!mentorship) {
        throw new NotFoundError('Mentorship not found.');
      }

      const isStudent = mentorship.studentUserId.toString() === req.user!.userId;
      const isMentor = mentorship.mentorUserId.toString() === req.user!.userId;
      const isStaff =
        req.user!.role === UserRole.ADMIN ||
        req.user!.role === UserRole.ALUMNI_OFFICER ||
        req.user!.role === UserRole.PLACEMENT_OFFICER;

      if (!isStudent && !isMentor && !isStaff) {
        throw new ForbiddenError('Access denied.');
      }

      const sessions = await SessionModel.find({ mentorshipId: id }).sort({ scheduledAt: 1 });

      res.json({
        success: true,
        data: sessions.map((s) => MentorshipController.sanitizeSessionNotes(s, req.user!.role)),
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateSessionStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { status, cancellationReason, newScheduledAt } = updateSessionStatusSchema.parse(req.body);

      let session;
      if (status === 'COMPLETED') {
        session = await SessionService.completeSession(req.user!.userId, sessionId);
      } else if (status === 'RESCHEDULED' && newScheduledAt) {
        session = await SessionService.rescheduleSession(req.user!.userId, sessionId, newScheduledAt);
      } else {
        const owned = await MentorshipController.assertSessionParticipant(sessionId, req.user!.userId);
        session = owned.session;
        session.status = status;
        if (cancellationReason) session.cancellationReason = cancellationReason;
        await session.save();
      }

      res.json({
        success: true,
        data: MentorshipController.sanitizeSessionNotes(session, req.user!.role),
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateSessionNotes(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { notes } = sessionNotesSchema.parse(req.body);
      const { session, isMentor } = await MentorshipController.assertSessionParticipant(sessionId, req.user!.userId);

      if (isMentor) {
        session.mentorNotes = notes;
      } else {
        session.studentNotes = notes;
      }
      await session.save();

      res.json({
        success: true,
        data: MentorshipController.sanitizeSessionNotes(session, req.user!.role),
      });
    } catch (error) {
      next(error);
    }
  }

  // --- GOALS & ACTION ITEMS ---
  public static async getGoals(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const goals = await GoalService.getGoals(id, req.user!.userId);

      res.json({
        success: true,
        data: goals,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createGoal(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validated = createGoalSchema.parse(req.body);
      const goal = await GoalService.createGoal(id, req.user!.userId, validated);

      res.status(201).json({
        success: true,
        data: goal,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateGoalStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { goalId } = req.params;
      const { status } = updateGoalStatusSchema.parse(req.body);
      const goal = await GoalService.updateGoalStatus(goalId, req.user!.userId, status);

      res.json({
        success: true,
        data: goal,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createActionItem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validated = createActionItemSchema.parse(req.body);
      const item = await GoalService.createActionItem(id, req.user!.userId, validated);

      res.status(201).json({
        success: true,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateActionItemStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { itemId } = req.params;
      const { status } = updateActionItemStatusSchema.parse(req.body);
      const item = await GoalService.updateActionItemStatus(itemId, req.user!.userId, status);

      res.json({
        success: true,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  // --- FEEDBACK ---
  public static async submitFeedback(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validated = submitFeedbackSchema.parse(req.body);
      const feedback = await FeedbackService.submitFeedback(req.user!.userId, req.user!.role, id, validated);

      res.status(201).json({
        success: true,
        data: feedback,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getFeedback(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const feedback = await FeedbackService.getFeedbackForMentorship(id, req.user!.userId, req.user!.role);

      res.json({
        success: true,
        data: feedback,
      });
    } catch (error) {
      next(error);
    }
  }

  // --- MESSAGES ---
  public static async sendMessage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { content } = sendMessageSchema.parse(req.body);
      const message = await MessagingService.sendMessage(id, req.user!.userId, req.user!.role, content);

      res.status(201).json({
        success: true,
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getMessages(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { limit = '50', before } = req.query;
      const messages = await MessagingService.getMessages(
        id,
        req.user!.userId,
        parseInt(limit as string, 10),
        before as string
      );

      res.json({
        success: true,
        data: messages,
      });
    } catch (error) {
      next(error);
    }
  }
}
