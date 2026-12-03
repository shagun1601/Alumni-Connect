import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { StudentProfileModel } from '../models/StudentProfile';
import { updateStudentProfileSchema } from '../validators/profile.validator';
import { NotFoundError } from '../utils/errors';

export class StudentController {
  public static async getMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const profile = await StudentProfileModel.findOne({ userId: req.user!.userId }).populate('userId', 'email fullName phoneNumber profilePictureUrl');
      if (!profile) {
        throw new NotFoundError('Student career profile not found.');
      }
      res.json({
        success: true,
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = updateStudentProfileSchema.parse(req.body);
      const profile = await StudentProfileModel.findOneAndUpdate(
        { userId: req.user!.userId },
        { $set: { ...validated, isProfileComplete: true } },
        { new: true, upsert: true }
      ).populate('userId', 'email fullName phoneNumber profilePictureUrl');

      res.json({
        success: true,
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }
}
