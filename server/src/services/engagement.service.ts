import { MentorshipModel } from '../models/Mentorship';
import { SessionModel } from '../models/Session';
import { NotificationModel } from '../models/Notification';
import { SystemSettingModel } from '../models/SystemSetting';
import { EngagementHealth } from '../types';
import { ENV } from '../config/env';

export class EngagementService {
  /**
   * Evaluates and updates engagement health across all active mentorships
   */
  public static async runEngagementAudit(): Promise<{ healthy: number; needsAttention: number; inactive: number }> {
    const inactivitySetting = await SystemSettingModel.findOne({ key: 'ENGAGEMENT_INACTIVITY_DAYS' });
    const thresholdDays = inactivitySetting ? Number(inactivitySetting.value) : ENV.ENGAGEMENT_INACTIVITY_DAYS;

    const now = new Date();
    const attentionThreshold = new Date(now.getTime() - thresholdDays * 24 * 60 * 60 * 1000);
    const inactiveThreshold = new Date(now.getTime() - thresholdDays * 2 * 24 * 60 * 60 * 1000);

    const activeMentorships = await MentorshipModel.find({ status: 'ACTIVE' });

    let healthyCount = 0;
    let attentionCount = 0;
    let inactiveCount = 0;

    for (const mentorship of activeMentorships) {
      const lastActive = mentorship.lastActivityAt || mentorship.startDate;
      let newHealth = EngagementHealth.HEALTHY;
      let healthNotes = 'Active communication and participation';

      if (lastActive < inactiveThreshold) {
        newHealth = EngagementHealth.INACTIVE;
        healthNotes = `No recorded activity for more than ${thresholdDays * 2} days.`;
        inactiveCount++;
      } else if (lastActive < attentionThreshold) {
        newHealth = EngagementHealth.NEEDS_ATTENTION;
        healthNotes = `No activity recorded in the past ${thresholdDays} days. Consider scheduling a catch-up session.`;
        attentionCount++;
      } else {
        healthyCount++;
      }

      if (mentorship.engagementHealth !== newHealth) {
        mentorship.engagementHealth = newHealth;
        mentorship.healthNotes = healthNotes;
        await mentorship.save();

        // If moved to NEEDS_ATTENTION, send friendly reminder to mentor and student
        if (newHealth === EngagementHealth.NEEDS_ATTENTION) {
          await NotificationModel.create({
            recipientId: mentorship.studentUserId,
            type: 'ENGAGEMENT',
            title: 'Mentorship Check-In',
            message: 'It has been a couple weeks since your last mentoring activity. Reach out to your mentor to schedule your next session!',
            link: `/student/mentorships/${mentorship._id}`,
          });
        }
      }
    }

    return {
      healthy: healthyCount,
      needsAttention: attentionCount,
      inactive: inactiveCount,
    };
  }
}
