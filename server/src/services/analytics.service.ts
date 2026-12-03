import { UserModel } from '../models/User';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { VerificationRequestModel } from '../models/VerificationRequest';
import { MentorshipRequestModel } from '../models/MentorshipRequest';
import { MentorshipModel } from '../models/Mentorship';
import { SessionModel } from '../models/Session';
import { GoalModel } from '../models/Goal';
import { FeedbackModel } from '../models/Feedback';
import { UserRole, VerificationStatus, RequestStatus, SessionStatus, GoalStatus } from '../types';

export class AnalyticsService {
  /**
   * Aggregates real DB metrics for Alumni Officers, Placement Officers, and Admins
   */
  public static async getProgrammeAnalytics() {
    const [
      totalStudents,
      totalAlumni,
      verifiedMentorsCount,
      pendingVerificationCount,
      activeMentorshipsCount,
      totalRequests,
      acceptedRequestsCount,
      declinedRequestsCount,
      expiredRequestsCount,
      pendingRequestsCount,
      totalSessions,
      completedSessionsCount,
      totalGoals,
      completedGoalsCount,
      capacityStats,
      healthStats,
      feedbackStats,
    ] = await Promise.all([
      UserModel.countDocuments({ role: UserRole.STUDENT }),
      UserModel.countDocuments({ role: UserRole.ALUMNI_MENTOR }),
      AlumnusProfileModel.countDocuments({ isVerified: true }),
      VerificationRequestModel.countDocuments({ status: VerificationStatus.PENDING }),
      MentorshipModel.countDocuments({ status: 'ACTIVE' }),
      MentorshipRequestModel.countDocuments(),
      MentorshipRequestModel.countDocuments({ status: RequestStatus.ACCEPTED }),
      MentorshipRequestModel.countDocuments({ status: RequestStatus.DECLINED }),
      MentorshipRequestModel.countDocuments({ status: RequestStatus.EXPIRED }),
      MentorshipRequestModel.countDocuments({ status: RequestStatus.PENDING }),
      SessionModel.countDocuments(),
      SessionModel.countDocuments({ status: SessionStatus.COMPLETED }),
      GoalModel.countDocuments(),
      GoalModel.countDocuments({ status: GoalStatus.COMPLETED }),
      AlumnusProfileModel.aggregate([
        { $match: { isVerified: true } },
        {
          $group: {
            _id: null,
            totalCapacity: { $sum: '$maxConcurrentMentees' },
            utilizedCapacity: { $sum: '$currentMenteesCount' },
          },
        },
      ]),
      MentorshipModel.aggregate([
        { $match: { status: 'ACTIVE' } },
        { $group: { _id: '$engagementHealth', count: { $sum: 1 } } },
      ]),
      FeedbackModel.aggregate([
        {
          $group: {
            _id: '$reviewerRole',
            avgOverall: { $avg: '$overallRating' },
            avgCommunication: { $avg: '$communicationRating' },
            avgUsefulness: { $avg: '$usefulnessRating' },
            avgGoalProgress: { $avg: '$goalProgressRating' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Calculate acceptance rate: accepted / resolved requests
    const resolvedRequests = acceptedRequestsCount + declinedRequestsCount + expiredRequestsCount;
    const acceptanceRate = resolvedRequests > 0 ? Math.round((acceptedRequestsCount / resolvedRequests) * 100) : 0;
    const expiredRate = resolvedRequests > 0 ? Math.round((expiredRequestsCount / resolvedRequests) * 100) : 0;

    // Capacity utilization
    const totalCap = capacityStats[0]?.totalCapacity || 0;
    const usedCap = capacityStats[0]?.utilizedCapacity || 0;
    const capacityUtilization = totalCap > 0 ? Math.round((usedCap / totalCap) * 100) : 0;

    // Session completion rate
    const sessionCompletionRate = totalSessions > 0 ? Math.round((completedSessionsCount / totalSessions) * 100) : 0;

    // Goal completion rate
    const goalCompletionRate = totalGoals > 0 ? Math.round((completedGoalsCount / totalGoals) * 100) : 0;

    // Engagement health breakdown
    const healthMap: Record<string, number> = { HEALTHY: 0, NEEDS_ATTENTION: 0, INACTIVE: 0 };
    healthStats.forEach((h: any) => {
      if (h._id) healthMap[h._id] = h.count;
    });

    // Satisfaction ratings
    let studentSatisfaction = 0;
    let mentorSatisfaction = 0;
    feedbackStats.forEach((f: any) => {
      if (f._id === UserRole.STUDENT) {
        studentSatisfaction = Math.round((f.avgOverall || 0) * 10) / 10;
      } else if (f._id === UserRole.ALUMNI_MENTOR) {
        mentorSatisfaction = Math.round((f.avgOverall || 0) * 10) / 10;
      }
    });

    return {
      overview: {
        totalStudents,
        totalAlumni,
        verifiedMentors: verifiedMentorsCount,
        pendingVerifications: pendingVerificationCount,
        activeMentorships: activeMentorshipsCount,
        pendingRequests: pendingRequestsCount,
      },
      rates: {
        acceptanceRate,
        expiredRate,
        capacityUtilization,
        sessionCompletionRate,
        goalCompletionRate,
      },
      capacity: {
        totalSlots: totalCap,
        usedSlots: usedCap,
        availableSlots: Math.max(0, totalCap - usedCap),
      },
      engagementHealth: healthMap,
      satisfaction: {
        studentRating: studentSatisfaction,
        mentorRating: mentorSatisfaction,
      },
      totals: {
        totalRequests,
        acceptedRequests: acceptedRequestsCount,
        declinedRequests: declinedRequestsCount,
        expiredRequests: expiredRequestsCount,
        totalSessions,
        completedSessions: completedSessionsCount,
        totalGoals,
        completedGoals: completedGoalsCount,
      },
    };
  }
}
