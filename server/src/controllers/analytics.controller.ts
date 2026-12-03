import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { AnalyticsService } from '../services/analytics.service';

export class AnalyticsController {
  public static async getProgrammeAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const analytics = await AnalyticsService.getProgrammeAnalytics();
      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async exportReport(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const analytics = await AnalyticsService.getProgrammeAnalytics();
      const csvRows = [
        'Metric,Value',
        `Total Students,${analytics.overview.totalStudents}`,
        `Total Alumni Mentors,${analytics.overview.totalAlumni}`,
        `Verified Mentors,${analytics.overview.verifiedMentors}`,
        `Pending Verifications,${analytics.overview.pendingVerifications}`,
        `Active Mentorships,${analytics.overview.activeMentorships}`,
        `Pending Requests,${analytics.overview.pendingRequests}`,
        `Request Acceptance Rate (%),${analytics.rates.acceptanceRate}%`,
        `Expired Request Rate (%),${analytics.rates.expiredRate}%`,
        `Mentor Capacity Utilization (%),${analytics.rates.capacityUtilization}%`,
        `Session Completion Rate (%),${analytics.rates.sessionCompletionRate}%`,
        `Goal Completion Rate (%),${analytics.rates.goalCompletionRate}%`,
        `Student Satisfaction (1-5),${analytics.satisfaction.studentRating}`,
        `Mentor Satisfaction (1-5),${analytics.satisfaction.mentorRating}`,
      ];

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="alumni-mentorship-analytics.csv"');
      res.send(csvRows.join('\n'));
    } catch (error) {
      next(error);
    }
  }
}
