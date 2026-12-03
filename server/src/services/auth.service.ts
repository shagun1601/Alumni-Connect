import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { UserModel, IUser } from '../models/User';
import { StudentProfileModel } from '../models/StudentProfile';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { VerificationRequestModel } from '../models/VerificationRequest';
import { AuditLogModel } from '../models/AuditLog';
import { UserRole, AccountStatus, VerificationStatus, MentoringStatus } from '../types';
import { BadRequestError, UnauthorizedError, ConflictError } from '../utils/errors';
import { ENV } from '../config/env';

export class AuthService {
  /**
   * Hashes a plain password with salt rounds
   */
  public static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   * Validates plain password against hash
   */
  public static async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  /**
   * Generates signed JWT token
   */
  public static generateToken(user: IUser): string {
    return jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        isVerifiedAlumni: user.isVerifiedAlumni,
      },
      ENV.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  /**
   * Sets secure HTTP-only cookie
   */
  public static setAuthCookie(res: Response, token: string): void {
  const isProduction = ENV.NODE_ENV === 'production';
  res.cookie('auth_token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

public static clearAuthCookie(res: Response): void {
  const isProduction = ENV.NODE_ENV === 'production';
  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });
}

  /**
   * Registers a new student and initializes their career profile
   */
  public static async registerStudent(data: any) {
    const existing = await UserModel.findOne({ email: data.email });
    if (existing) {
      throw new ConflictError('An account with this email address already exists.');
    }

    const passwordHash = await this.hashPassword(data.password);
    const user = await UserModel.create({
      email: data.email,
      passwordHash,
      role: UserRole.STUDENT,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      status: AccountStatus.ACTIVE,
      isVerifiedAlumni: false,
    });

    const studentProfile = await StudentProfileModel.create({
      userId: user._id,
      degree: data.degree,
      department: data.department,
      academicYear: data.academicYear,
      currentSemester: data.currentSemester,
      skills: data.skills || [],
      areasOfInterest: data.areasOfInterest || [],
      targetIndustries: data.targetIndustries || [],
      targetJobRoles: data.targetJobRoles || [],
      careerGoals: data.careerGoals || [],
      preferredMentoringTopics: data.preferredMentoringTopics || [],
      preferredMentoringFormat: data.preferredMentoringFormat || 'REMOTE',
      isProfileComplete: true,
    });

    await AuditLogModel.create({
      action: 'STUDENT_REGISTERED',
      performedBy: user._id,
      targetEntity: 'User',
      entityId: user._id.toString(),
      details: { email: user.email, degree: data.degree },
    });

    return { user, studentProfile };
  }

  /**
   * Registers an alumnus mentor and initiates pending verification request
   */
  public static async registerAlumni(data: any) {
    const existing = await UserModel.findOne({ email: data.email });
    if (existing) {
      throw new ConflictError('An account with this email address already exists.');
    }

    const passwordHash = await this.hashPassword(data.password);
    const user = await UserModel.create({
      email: data.email,
      passwordHash,
      role: UserRole.ALUMNI_MENTOR,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      status: AccountStatus.PENDING_VERIFICATION,
      isVerifiedAlumni: false,
    });

    const alumnusProfile = await AlumnusProfileModel.create({
      userId: user._id,
      fullName: data.fullName,
      graduationYear: data.graduationYear,
      degree: data.degree,
      department: data.department,
      currentRole: data.currentRole,
      currentCompany: data.currentCompany,
      industry: data.industry,
      yearsOfExperience: data.yearsOfExperience || 1,
      bio: data.bio,
      skills: data.skills || [],
      expertiseTags: data.expertiseTags || [],
      mentoringTopics: data.mentoringTopics || [],
      preferredStudentInterests: data.preferredStudentInterests || [],
      maxConcurrentMentees: data.maxConcurrentMentees || 3,
      currentMenteesCount: 0,
      mentoringStatus: MentoringStatus.AVAILABLE,
      isVerified: false,
      verificationStatus: VerificationStatus.PENDING,
      institutionalId: data.institutionalId,
      linkedinUrl: data.linkedinUrl,
      portfolioUrl: data.portfolioUrl,
    });

    const verificationRequest = await VerificationRequestModel.create({
      alumnusProfileId: alumnusProfile._id,
      userId: user._id,
      fullName: data.fullName,
      institutionalId: data.institutionalId,
      degree: data.degree,
      department: data.department,
      graduationYear: data.graduationYear,
      currentCompany: data.currentCompany,
      currentRole: data.currentRole,
      status: VerificationStatus.PENDING,
    });

    await AuditLogModel.create({
      action: 'ALUMNI_REGISTERED_VERIFICATION_PENDING',
      performedBy: user._id,
      targetEntity: 'AlumnusProfile',
      entityId: alumnusProfile._id.toString(),
      details: { institutionalId: data.institutionalId, company: data.currentCompany },
    });

    return { user, alumnusProfile, verificationRequest };
  }

  /**
   * Authenticates user credentials and checks account status
   */
  public static async login(email: string, plainPassword: string) {
    const user = await UserModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password credentials.');
    }

    const isMatch = await this.comparePassword(plainPassword, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password credentials.');
    }

    if (user.status === AccountStatus.SUSPENDED) {
      throw new BadRequestError('This account is suspended. Please contact administrator.');
    }

    const token = this.generateToken(user);

    await AuditLogModel.create({
      action: 'USER_LOGIN',
      performedBy: user._id,
      targetEntity: 'User',
      entityId: user._id.toString(),
      details: { role: user.role },
    });

    return { user, token };
  }
}
