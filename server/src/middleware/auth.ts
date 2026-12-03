import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { AuthenticatedRequest, AuthUserPayload, UserRole, AccountStatus } from '../types';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { UserModel } from '../models/User';

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token = req.cookies?.auth_token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedError('Authentication token missing. Please sign in.');
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, ENV.JWT_SECRET);
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Session expired. Please sign in again.');
      }
      throw new UnauthorizedError('Invalid authentication token.');
    }

    // Verify user still exists and is active
    const user = await UserModel.findById(decoded.userId).lean();
    if (!user) {
      throw new UnauthorizedError('User account not found.');
    }

    if (user.status === AccountStatus.SUSPENDED) {
      throw new ForbiddenError('Account has been suspended. Please contact administration.');
    }

    req.user = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      isVerifiedAlumni: user.isVerifiedAlumni,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Access denied. Role '${req.user.role}' is not authorized for this action.`
        )
      );
    }

    next();
  };
}

export function requireVerifiedAlumni(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required.'));
  }

  if (req.user.role !== UserRole.ALUMNI_MENTOR) {
    return next(new ForbiddenError('Only alumni mentors can perform this action.'));
  }

  if (!req.user.isVerifiedAlumni) {
    return next(
      new ForbiddenError('Mentor profile must be approved by an Alumni Officer before accessing this feature.')
    );
  }

  next();
}
