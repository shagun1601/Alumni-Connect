import mongoose from 'mongoose';
import { VerificationRequestModel } from '../models/VerificationRequest';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { UserModel } from '../models/User';
import { AuditLogModel } from '../models/AuditLog';
import { NotificationModel } from '../models/Notification';
import { VerificationStatus, AccountStatus, UserRole } from '../types';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class VerificationService {
  /**
   * Retrieves pending or all verification requests for Alumni Officers
   */
  public static async getRequests(status?: VerificationStatus) {
    const filter = status ? { status } : {};
    return VerificationRequestModel.find(filter)
      .populate('userId', 'email fullName phoneNumber')
      .sort({ createdAt: -1 });
  }

  /**
   * Retrieves single verification request by ID
   */
  public static async getRequestById(id: string) {
    const request = await VerificationRequestModel.findById(id).populate('userId', 'email fullName');
    if (!request) {
      throw new NotFoundError('Verification request not found.');
    }
    return request;
  }

  /**
   * Processes Officer review decision (Approve / Reject)
   */
  public static async reviewRequest(requestId: string, reviewerId: string, decision: VerificationStatus, reason?: string) {
    const request = await VerificationRequestModel.findById(requestId);
    if (!request) {
      throw new NotFoundError('Verification request not found.');
    }

    if (request.status !== VerificationStatus.PENDING) {
      throw new BadRequestError(`Request is already ${request.status.toLowerCase()}.`);
    }

    request.status = decision;
    request.reviewedBy = new mongoose.Types.ObjectId(reviewerId);
    request.reviewDecisionReason = reason;
    request.reviewedAt = new Date();
    await request.save();

    const isApproved = decision === VerificationStatus.APPROVED;

    // Update AlumnusProfile
    await AlumnusProfileModel.findByIdAndUpdate(request.alumnusProfileId, {
      isVerified: isApproved,
      verificationStatus: decision,
      verificationNotes: reason || (isApproved ? 'Approved by Alumni Relations Officer' : 'Rejected by Officer'),
      verifiedAt: isApproved ? new Date() : undefined,
      verifiedBy: isApproved ? new mongoose.Types.ObjectId(reviewerId) : undefined,
    });

    // Update User record
    await UserModel.findByIdAndUpdate(request.userId, {
      isVerifiedAlumni: isApproved,
      status: isApproved ? AccountStatus.ACTIVE : AccountStatus.PENDING_VERIFICATION,
    });

    // Create Notification for the Alumnus
    await NotificationModel.create({
      recipientId: request.userId,
      type: 'VERIFICATION',
      title: isApproved ? 'Alumni Profile Verified!' : 'Alumni Verification Update',
      message: isApproved
        ? 'Congratulations! Your alumni status has been verified by the Alumni Relations Office. You are now active in the mentor directory.'
        : `Your alumni verification request was not approved. Reason: ${reason || 'Additional documentation required.'}`,
      link: '/mentor/verification-status',
    });

    // Create Audit Log
    await AuditLogModel.create({
      action: isApproved ? 'ALUMNI_VERIFICATION_APPROVED' : 'ALUMNI_VERIFICATION_REJECTED',
      performedBy: reviewerId,
      targetEntity: 'VerificationRequest',
      entityId: request._id.toString(),
      details: {
        alumnusUserId: request.userId.toString(),
        institutionalId: request.institutionalId,
        decision,
        reason,
      },
    });

    return request;
  }
}
