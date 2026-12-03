import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, MentoringStatus } from '../types';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { MatchingService } from '../services/matching.service';
import { serializeMentorProfile, serializeMentorList } from '../utils/serializers';
import { NotFoundError } from '../utils/errors';
import { escapeRegex } from '../utils/regex';

export class MentorDiscoveryController {
  /**
   * Public / student mentor directory
   */
  public static async listMentors(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { industry, skill, search, page = '1', limit = '12' } = req.query;
      const pageNum = parseInt(page as string, 10) || 1;
      const limitNum = parseInt(limit as string, 10) || 12;

      // Only verified alumni are visible
      const filter: any = {
        isVerified: true,
      };

      if (industry) {
        filter.industry = new RegExp(escapeRegex(industry as string), 'i');
      }

      if (skill) {
        filter.skills = { $in: [new RegExp(escapeRegex(skill as string), 'i')] };
      }

      if (search) {
        const regex = new RegExp(escapeRegex(search as string), 'i');
        filter.$or = [
          { fullName: regex },
          { currentCompany: regex },
          { currentRole: regex },
          { bio: regex },
          { skills: { $in: [regex] } },
        ];
      }

      const total = await AlumnusProfileModel.countDocuments(filter);
      const mentors = await AlumnusProfileModel.find(filter)
        .populate('userId', 'fullName profilePictureUrl')
        .sort({ mentoringStatus: 1, currentMenteesCount: 1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      // CRITICAL PRIVACY: Serialize using viewer role (student gets stripped DTO)
      const serialized = serializeMentorList(mentors, req.user?.role, req.user?.userId);

      res.json({
        success: true,
        data: serialized,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves single mentor profile
   */
  public static async getMentorById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const mentor = await AlumnusProfileModel.findById(id).populate('userId', 'fullName profilePictureUrl email phoneNumber');

      if (!mentor || !mentor.isVerified) {
        throw new NotFoundError('Verified alumnus mentor not found.');
      }

      // CRITICAL PRIVACY: Student callers receive stripped DTO without email/phone
      const serialized = serializeMentorProfile(mentor, req.user?.role, req.user?.userId);

      res.json({
        success: true,
        data: serialized,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Computes personalized and explainable match recommendations for student
   */
  public static async getRecommendations(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { industry, skill, search, minExperience } = req.query;

      const recommendations = await MatchingService.getRecommendationsForStudent(
        req.user!.userId,
        {
          industry: industry as string,
          skill: skill as string,
          search: search as string,
          minExperience: minExperience ? parseInt(minExperience as string, 10) : undefined,
        }
      );

      res.json({
        success: true,
        data: recommendations,
      });
    } catch (error) {
      next(error);
    }
  }
}
