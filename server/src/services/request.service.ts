import mongoose from 'mongoose';
import { MentorshipRequestModel } from '../models/MentorshipRequest';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { StudentProfileModel } from '../models/StudentProfile';
import { MentorshipModel } from '../models/Mentorship';
import { NotificationModel } from '../models/Notification';
import { AuditLogModel } from '../models/AuditLog';
import { SystemSettingModel } from '../models/SystemSetting';
import { RequestStatus, MentoringStatus, EngagementHealth, UserRole } from '../types';
import { BadRequestError, NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';
import { ENV } from '../config/env';

export class RequestService {
  /**
   * Helper to retrieve configured limits
   */
  public static async getSystemLimits() {
    const pendingSetting = await SystemSettingModel.findOne({ key: 'MAX_STUDENT_PENDING_REQUESTS' });
    const expirySetting = await SystemSettingModel.findOne({ key: 'REQUEST_EXPIRY_DAYS' });

    return {
      maxPendingRequests: pendingSetting ? Number(pendingSetting.value) : ENV.MAX_STUDENT_PENDING_REQUESTS,
      expiryDays: expirySetting ? Number(expirySetting.value) : ENV.REQUEST_EXPIRY_DAYS,
    };
  }

  /**
   * Student submits a new mentorship request
   */
  public static async createRequest(studentUserId: string, data: {
    mentorId: string;
    objective: string;
    targetTopics: string[];
    preferredSchedule?: string;
  }) {
    const studentProfile = await StudentProfileModel.findOne({ userId: studentUserId });
    if (!studentProfile) {
      throw new NotFoundError('Student career profile not found.');
    }

    const mentorProfile = await AlumnusProfileModel.findById(data.mentorId);
    if (!mentorProfile) {
      throw new NotFoundError('Mentor profile not found.');
    }

    if (!mentorProfile.isVerified) {
      throw new BadRequestError('This mentor is not yet verified.');
    }

    if (mentorProfile.mentoringStatus === MentoringStatus.PAUSED) {
      throw new BadRequestError('This mentor is currently paused and not accepting new mentees.');
    }

    if (mentorProfile.currentMenteesCount >= mentorProfile.maxConcurrentMentees) {
      throw new ConflictError('This mentor has reached their maximum capacity.');
    }

    const limits = await this.getSystemLimits();

    // Check student pending request throttling
    const currentPendingCount = await MentorshipRequestModel.countDocuments({
      studentUserId,
      status: RequestStatus.PENDING,
    });

    if (currentPendingCount >= limits.maxPendingRequests) {
      throw new BadRequestError(
        `Request limit reached. You can only have up to ${limits.maxPendingRequests} active pending requests at a time.`
      );
    }

    // Check duplicate pending request for this mentor
    const existingActive = await MentorshipRequestModel.findOne({
      studentUserId,
      mentorProfileId: mentorProfile._id,
      status: RequestStatus.PENDING,
    });

    if (existingActive) {
      throw new ConflictError('You already have a pending mentorship request with this mentor.');
    }

    // Check existing active mentorship
    const existingMentorship = await MentorshipModel.findOne({
      studentUserId,
      mentorProfileId: mentorProfile._id,
      status: 'ACTIVE',
    });

    if (existingMentorship) {
      throw new ConflictError('You already have an active mentorship with this mentor.');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + limits.expiryDays);

    const request = await MentorshipRequestModel.create({
      studentUserId,
      studentProfileId: studentProfile._id,
      mentorProfileId: mentorProfile._id,
      mentorUserId: mentorProfile.userId,
      objective: data.objective,
      targetTopics: data.targetTopics,
      preferredSchedule: data.preferredSchedule,
      status: RequestStatus.PENDING,
      expiresAt,
    });

    // Notify the mentor
    await NotificationModel.create({
      recipientId: mentorProfile.userId,
      type: 'REQUEST',
      title: 'New Mentorship Request',
      message: `You received a new mentorship request from a student interested in: ${data.targetTopics.join(', ')}.`,
      link: '/mentor/requests',
    });

    await AuditLogModel.create({
      action: 'MENTORSHIP_REQUEST_CREATED',
      performedBy: studentUserId,
      targetEntity: 'MentorshipRequest',
      entityId: request._id.toString(),
      details: { mentorProfileId: mentorProfile._id.toString() },
    });

    return request;
  }

  /**
   * Mentor accepts a request with atomic capacity enforcement
   */
  public static async acceptRequest(requestId: string, mentorUserId: string) {
    const request = await MentorshipRequestModel.findById(requestId);
    if (!request) {
      throw new NotFoundError('Mentorship request not found.');
    }

    if (request.mentorUserId.toString() !== mentorUserId) {
      throw new ForbiddenError('You are not authorized to accept this request.');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestError(`Cannot accept request: request is already ${request.status.toLowerCase()}.`);
    }

    if (new Date() > request.expiresAt) {
      request.status = RequestStatus.EXPIRED;
      await request.save();
      throw new BadRequestError('This mentorship request has expired and can no longer be accepted.');
    }

    // CRITICAL: Atomic capacity increment with conditional safety
    const updatedMentor = await AlumnusProfileModel.findOneAndUpdate(
      {
        _id: request.mentorProfileId,
        mentoringStatus: { $ne: MentoringStatus.PAUSED },
        $expr: { $lt: ['$currentMenteesCount', '$maxConcurrentMentees'] },
      },
      {
        $inc: { currentMenteesCount: 1 },
      },
      { new: true }
    );

    if (!updatedMentor) {
      throw new ConflictError(
        'Cannot accept request. You have reached your maximum mentee capacity or mentoring is currently paused.'
      );
    }

    // If capacity reached, flag mentoringStatus as FULL
    if (updatedMentor.currentMenteesCount >= updatedMentor.maxConcurrentMentees) {
      await AlumnusProfileModel.findByIdAndUpdate(updatedMentor._id, {
        mentoringStatus: MentoringStatus.FULL,
      });
    }

    request.status = RequestStatus.ACCEPTED;
    request.respondedAt = new Date();
    await request.save();

    // Create the active Mentorship record
    const mentorship = await MentorshipModel.create({
      studentUserId: request.studentUserId,
      studentProfileId: request.studentProfileId,
      mentorUserId: request.mentorUserId,
      mentorProfileId: request.mentorProfileId,
      requestId: request._id,
      status: 'ACTIVE',
      startDate: new Date(),
      lastActivityAt: new Date(),
      engagementHealth: EngagementHealth.HEALTHY,
    });

    // Notify the student
    await NotificationModel.create({
      recipientId: request.studentUserId,
      type: 'REQUEST',
      title: 'Mentorship Request Accepted!',
      message: `Your mentor accepted your mentorship request! You can now schedule sessions and collaborate.`,
      link: `/student/mentorships/${mentorship._id}`,
    });

    await AuditLogModel.create({
      action: 'MENTORSHIP_REQUEST_ACCEPTED',
      performedBy: mentorUserId,
      targetEntity: 'Mentorship',
      entityId: mentorship._id.toString(),
      details: { requestId: request._id.toString(), menteeCount: updatedMentor.currentMenteesCount },
    });

    return { request, mentorship };
  }

  /**
   * Mentor declines a request with optional reason
   */
  public static async declineRequest(requestId: string, mentorUserId: string, reason?: string) {
    const request = await MentorshipRequestModel.findById(requestId);
    if (!request) {
      throw new NotFoundError('Mentorship request not found.');
    }

    if (request.mentorUserId.toString() !== mentorUserId) {
      throw new ForbiddenError('You are not authorized to decline this request.');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestError(`Cannot decline request: request is already ${request.status.toLowerCase()}.`);
    }

    request.status = RequestStatus.DECLINED;
    request.declineReason = reason;
    request.respondedAt = new Date();
    await request.save();

    // Notify the student
    await NotificationModel.create({
      recipientId: request.studentUserId,
      type: 'REQUEST',
      title: 'Mentorship Request Update',
      message: reason
        ? `Your mentorship request was declined. Reason: "${reason}"`
        : `Your mentorship request could not be accepted at this time due to mentor schedule constraints.`,
      link: '/student/requests',
    });

    await AuditLogModel.create({
      action: 'MENTORSHIP_REQUEST_DECLINED',
      performedBy: mentorUserId,
      targetEntity: 'MentorshipRequest',
      entityId: request._id.toString(),
      details: { reason },
    });

    return request;
  }

  /**
   * Student cancels a pending request
   */
  public static async cancelRequest(requestId: string, studentUserId: string) {
    const request = await MentorshipRequestModel.findById(requestId);
    if (!request) {
      throw new NotFoundError('Mentorship request not found.');
    }

    if (request.studentUserId.toString() !== studentUserId) {
      throw new ForbiddenError('You can only cancel your own mentorship requests.');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestError('Only pending requests can be cancelled.');
    }

    request.status = RequestStatus.CANCELLED;
    request.respondedAt = new Date();
    await request.save();

    await AuditLogModel.create({
      action: 'MENTORSHIP_REQUEST_CANCELLED',
      performedBy: studentUserId,
      targetEntity: 'MentorshipRequest',
      entityId: request._id.toString(),
    });

    return request;
  }

  /**
   * Scheduled Expiry Job: expires overdue pending requests
   */
  public static async processExpiredRequests(): Promise<number> {
    const now = new Date();
    const expiredRequests = await MentorshipRequestModel.find({
      status: RequestStatus.PENDING,
      expiresAt: { $lt: now },
    });

    for (const req of expiredRequests) {
      req.status = RequestStatus.EXPIRED;
      req.respondedAt = now;
      await req.save();

      await NotificationModel.create({
        recipientId: req.studentUserId,
        type: 'REQUEST',
        title: 'Mentorship Request Expired',
        message: 'Your mentorship request was not responded to within the response window and has expired.',
        link: '/student/requests',
      });
    }

    return expiredRequests.length;
  }
}
