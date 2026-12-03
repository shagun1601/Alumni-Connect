import { Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthenticatedRequest, UserRole } from '../types';
import { registerStudentSchema, registerAlumniSchema, loginSchema } from '../validators/auth.validator';
import { UserModel } from '../models/User';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { StudentProfileModel } from '../models/StudentProfile';
import { UnauthorizedError } from '../utils/errors';

export class AuthController {
  public static async registerStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = registerStudentSchema.parse(req.body);
      const { user, studentProfile } = await AuthService.registerStudent(validated);
      const token = AuthService.generateToken(user);
      AuthService.setAuthCookie(res, token);

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
          },
          profile: studentProfile,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async registerAlumni(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = registerAlumniSchema.parse(req.body);
      const { user, alumnusProfile, verificationRequest } = await AuthService.registerAlumni(validated);
      const token = AuthService.generateToken(user);
      AuthService.setAuthCookie(res, token);

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            isVerifiedAlumni: false,
          },
          profile: alumnusProfile,
          verificationRequestId: verificationRequest._id,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const { user, token } = await AuthService.login(email, password);
      AuthService.setAuthCookie(res, token);

      let profileData = null;
      if (user.role === UserRole.STUDENT) {
        profileData = await StudentProfileModel.findOne({ userId: user._id });
      } else if (user.role === UserRole.ALUMNI_MENTOR) {
        profileData = await AlumnusProfileModel.findOne({ userId: user._id });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            isVerifiedAlumni: user.isVerifiedAlumni,
          },
          profile: profileData,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      AuthService.clearAuthCookie(res);
      res.json({
        success: true,
        message: 'Successfully logged out.',
      });
    } catch (error) {
      next(error);
    }
  }

  public static async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Not authenticated');
      }

      const user = await UserModel.findById(req.user.userId).select('-passwordHash');
      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      let profile = null;
      if (user.role === UserRole.STUDENT) {
        profile = await StudentProfileModel.findOne({ userId: user._id });
      } else if (user.role === UserRole.ALUMNI_MENTOR) {
        profile = await AlumnusProfileModel.findOne({ userId: user._id });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            phoneNumber: user.phoneNumber,
            profilePictureUrl: user.profilePictureUrl,
            status: user.status,
            isVerifiedAlumni: user.isVerifiedAlumni,
          },
          profile,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
