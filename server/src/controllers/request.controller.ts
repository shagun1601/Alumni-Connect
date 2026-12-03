import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, UserRole } from '../types';
import { RequestService } from '../services/request.service';
import { MentorshipRequestModel } from '../models/MentorshipRequest';
import { createMentorshipRequestSchema, declineRequestSchema } from '../validators/allOther.validator';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { sanitizeMentorshipForStudent } from '../utils/serializers';

export class RequestController {
  public static async createRequest(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = createMentorshipRequestSchema.parse(req.body);
      const request = await RequestService.createRequest(req.user!.userId, validated);

      res.status(201).json({
        success: true,
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getMyRequests(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status } = req.query;
      const query: any = {};
      if (status) query.status = status;

      if (req.user!.role === UserRole.STUDENT) {
        query.studentUserId = req.user!.userId;
      } else if (req.user!.role === UserRole.ALUMNI_MENTOR) {
        query.mentorUserId = req.user!.userId;
      }

      const requests = await MentorshipRequestModel.find(query)
        .populate('studentUserId', 'fullName profilePictureUrl')
        .populate('studentProfileId')
        .populate('mentorProfileId')
        .sort({ createdAt: -1 })
        .lean();

      // If student, sanitize mentor fields
      const sanitized = req.user!.role === UserRole.STUDENT
        ? requests.map(r => sanitizeMentorshipForStudent(r))
        : requests;

      res.json({
        success: true,
        data: sanitized,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getRequestById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const request = await MentorshipRequestModel.findById(id)
        .populate('studentUserId', 'fullName profilePictureUrl')
        .populate('studentProfileId')
        .populate('mentorProfileId')
        .lean();

      if (!request) {
        throw new NotFoundError('Mentorship request not found.');
      }

      const isStudent = request.studentUserId?._id?.toString() === req.user!.userId;
      const isMentor = request.mentorUserId?.toString() === req.user!.userId;
      const isStaff = req.user!.role === UserRole.ADMIN || req.user!.role === UserRole.ALUMNI_OFFICER;

      if (!isStudent && !isMentor && !isStaff) {
        throw new ForbiddenError('Access denied.');
      }

      const result = isStudent ? sanitizeMentorshipForStudent(request) : request;

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async acceptRequest(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await RequestService.acceptRequest(id, req.user!.userId);

      res.json({
        success: true,
        message: 'Mentorship request accepted successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async declineRequest(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { reason } = declineRequestSchema.parse(req.body);
      const request = await RequestService.declineRequest(id, req.user!.userId, reason);

      res.json({
        success: true,
        message: 'Mentorship request declined.',
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async cancelRequest(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const request = await RequestService.cancelRequest(id, req.user!.userId);

      res.json({
        success: true,
        message: 'Mentorship request cancelled.',
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }
}
