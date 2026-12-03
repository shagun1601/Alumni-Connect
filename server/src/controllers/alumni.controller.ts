import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, UserRole, VerificationStatus, MentoringStatus } from '../types';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { VerificationRequestModel } from '../models/VerificationRequest';
import { updateAlumniProfileSchema, updateCapacitySchema, updateAvailabilitySchema } from '../validators/profile.validator';
import { submitVerificationSchema } from '../validators/allOther.validator';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { serializeMentorProfile } from '../utils/serializers';

export class AlumniController {
  public static async getMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const profile = await AlumnusProfileModel.findOne({ userId: req.user!.userId }).populate('userId', 'email phoneNumber fullName');
      if (!profile) {
        throw new NotFoundError('Alumnus profile not found.');
      }
      res.json({
        success: true,
        data: serializeMentorProfile(profile, req.user!.role, req.user!.userId),
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = updateAlumniProfileSchema.parse(req.body);
      const profile = await AlumnusProfileModel.findOneAndUpdate(
        { userId: req.user!.userId },
        { $set: validated },
        { new: true }
      ).populate('userId', 'email phoneNumber fullName');

      if (!profile) {
        throw new NotFoundError('Alumnus profile not found.');
      }

      res.json({
        success: true,
        data: serializeMentorProfile(profile, req.user!.role, req.user!.userId),
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateCapacity(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { maxConcurrentMentees, mentoringStatus } = updateCapacitySchema.parse(req.body);
      const profile = await AlumnusProfileModel.findOne({ userId: req.user!.userId });
      if (!profile) {
        throw new NotFoundError('Alumnus profile not found.');
      }

      if (profile.currentMenteesCount > maxConcurrentMentees) {
        throw new BadRequestError(`Cannot set capacity to ${maxConcurrentMentees} as you currently have ${profile.currentMenteesCount} active mentees.`);
      }

      let newStatus: MentoringStatus = mentoringStatus;
      if (profile.currentMenteesCount >= maxConcurrentMentees && mentoringStatus !== MentoringStatus.PAUSED) {
        newStatus = MentoringStatus.FULL;
      }

      profile.maxConcurrentMentees = maxConcurrentMentees;
      profile.mentoringStatus = newStatus;
      await profile.save();

      res.json({
        success: true,
        data: serializeMentorProfile(profile, req.user!.role, req.user!.userId),
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateAvailability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { availabilityWindows } = updateAvailabilitySchema.parse(req.body);
      const profile = await AlumnusProfileModel.findOneAndUpdate(
        { userId: req.user!.userId },
        { $set: { availabilityWindows } },
        { new: true }
      );

      res.json({
        success: true,
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getVerificationStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const verification = await VerificationRequestModel.findOne({ userId: req.user!.userId }).sort({ createdAt: -1 });
      const profile = await AlumnusProfileModel.findOne({ userId: req.user!.userId });

      res.json({
        success: true,
        data: {
          isVerified: profile?.isVerified || false,
          verificationStatus: profile?.verificationStatus || VerificationStatus.UNSUBMITTED,
          request: verification || null,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async submitVerification(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = submitVerificationSchema.parse(req.body);
      const profile = await AlumnusProfileModel.findOne({ userId: req.user!.userId });
      if (!profile) {
        throw new NotFoundError('Alumnus profile not found.');
      }

      const request = await VerificationRequestModel.create({
        alumnusProfileId: profile._id,
        userId: req.user!.userId,
        fullName: req.user!.fullName,
        institutionalId: validated.institutionalId,
        degree: validated.degree,
        department: validated.department,
        graduationYear: validated.graduationYear,
        currentCompany: validated.currentCompany,
        currentRole: validated.currentRole,
        documentNote: validated.documentNote,
        status: VerificationStatus.PENDING,
      });

      profile.verificationStatus = VerificationStatus.PENDING;
      profile.institutionalId = validated.institutionalId;
      await profile.save();

      res.status(201).json({
        success: true,
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }
}
