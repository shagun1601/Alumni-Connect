import mongoose from 'mongoose';
import { SessionModel } from '../models/Session';
import { MentorshipModel } from '../models/Mentorship';
import { NotificationModel } from '../models/Notification';
import { SessionStatus, UserRole } from '../types';
import { BadRequestError, NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';

export class SessionService {
  /**
   * Helper to check for schedule overlaps (conflict detection)
   */
  public static async checkForScheduleConflicts(
    participantUserId: string,
    scheduledAt: Date,
    durationMinutes: number,
    excludeSessionId?: string
  ): Promise<boolean> {
    const start = new Date(scheduledAt);
    const end = new Date(start.getTime() + durationMinutes * 60000);

    // Look for active scheduled sessions for this user that overlap
    const filter: any = {
      $or: [{ mentorUserId: participantUserId }, { studentUserId: participantUserId }],
      status: SessionStatus.SCHEDULED,
      scheduledAt: {
        $gte: new Date(start.getTime() - 180 * 60000), // Within 3 hours
        $lte: end,
      },
    };

    if (excludeSessionId) {
      filter._id = { $ne: new mongoose.Types.ObjectId(excludeSessionId) };
    }

    const sessions = await SessionModel.find(filter);

    for (const s of sessions) {
      const sStart = new Date(s.scheduledAt).getTime();
      const sEnd = sStart + s.durationMinutes * 60000;
      const targetStart = start.getTime();
      const targetEnd = end.getTime();

      // Check overlap: max(start1, start2) < min(end1, end2)
      if (Math.max(sStart, targetStart) < Math.min(sEnd, targetEnd)) {
        return true; // Overlap detected
      }
    }

    return false;
  }

  /**
   * Schedules a new mentorship session
   */
  public static async createSession(userId: string, userRole: UserRole, mentorshipId: string, data: {
    title: string;
    agenda?: string;
    scheduledAt: string;
    durationMinutes: number;
    meetingUrl?: string;
  }) {
    const mentorship = await MentorshipModel.findById(mentorshipId);
    if (!mentorship) {
      throw new NotFoundError('Mentorship relationship not found.');
    }

    const isStudent = mentorship.studentUserId.toString() === userId;
    const isMentor = mentorship.mentorUserId.toString() === userId;

    if (!isStudent && !isMentor) {
      throw new ForbiddenError('You are not authorized to schedule sessions for this mentorship.');
    }

    if (mentorship.status !== 'ACTIVE') {
      throw new BadRequestError('Cannot schedule sessions for an inactive or concluded mentorship.');
    }

    const scheduledDate = new Date(data.scheduledAt);
    if (isNaN(scheduledDate.getTime()) || scheduledDate < new Date()) {
      throw new BadRequestError('Session must be scheduled for a future date and time.');
    }

    // Check conflict for mentor
    const mentorConflict = await this.checkForScheduleConflicts(
      mentorship.mentorUserId.toString(),
      scheduledDate,
      data.durationMinutes
    );
    if (mentorConflict) {
      throw new ConflictError('Mentor already has another session scheduled during this time window.');
    }

    // Check conflict for student
    const studentConflict = await this.checkForScheduleConflicts(
      mentorship.studentUserId.toString(),
      scheduledDate,
      data.durationMinutes
    );
    if (studentConflict) {
      throw new ConflictError('You already have another session scheduled during this time window.');
    }

    const session = await SessionModel.create({
      mentorshipId: mentorship._id,
      studentUserId: mentorship.studentUserId,
      mentorUserId: mentorship.mentorUserId,
      title: data.title,
      agenda: data.agenda,
      scheduledAt: scheduledDate,
      durationMinutes: data.durationMinutes || 45,
      meetingUrl: data.meetingUrl,
      status: SessionStatus.SCHEDULED,
    });

    // Update last activity on mentorship
    mentorship.lastActivityAt = new Date();
    await mentorship.save();

    // Notify the other participant
    const recipientId = isStudent ? mentorship.mentorUserId : mentorship.studentUserId;
    await NotificationModel.create({
      recipientId,
      type: 'SESSION',
      title: 'New Session Scheduled',
      message: `A new mentoring session "${data.title}" was scheduled for ${scheduledDate.toLocaleDateString()}.`,
      link: isStudent ? '/mentor/sessions' : '/student/sessions',
    });

    return session;
  }

  /**
   * Reschedules an existing session
   */
  public static async rescheduleSession(userId: string, sessionId: string, newScheduledAt: string) {
    const session = await SessionModel.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Session not found.');
    }

    const isStudent = session.studentUserId.toString() === userId;
    const isMentor = session.mentorUserId.toString() === userId;

    if (!isStudent && !isMentor) {
      throw new ForbiddenError('You are not a participant in this session.');
    }

    const newDate = new Date(newScheduledAt);
    if (isNaN(newDate.getTime()) || newDate < new Date()) {
      throw new BadRequestError('New session date must be in the future.');
    }

    // Check conflicts
    const mentorConflict = await this.checkForScheduleConflicts(
      session.mentorUserId.toString(),
      newDate,
      session.durationMinutes,
      session._id.toString()
    );
    if (mentorConflict) {
      throw new ConflictError('Mentor has a scheduling conflict at the new time.');
    }

    const studentConflict = await this.checkForScheduleConflicts(
      session.studentUserId.toString(),
      newDate,
      session.durationMinutes,
      session._id.toString()
    );
    if (studentConflict) {
      throw new ConflictError('Student has a scheduling conflict at the new time.');
    }

    session.scheduledAt = newDate;
    session.status = SessionStatus.RESCHEDULED;
    await session.save();

    const recipientId = isStudent ? session.mentorUserId : session.studentUserId;
    await NotificationModel.create({
      recipientId,
      type: 'SESSION',
      title: 'Session Rescheduled',
      message: `The session "${session.title}" was rescheduled to ${newDate.toLocaleString()}.`,
      link: isStudent ? '/mentor/sessions' : '/student/sessions',
    });

    return session;
  }

  /**
   * Completes a session and records notes
   */
  public static async completeSession(userId: string, sessionId: string, notes?: string) {
    const session = await SessionModel.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Session not found.');
    }

    const isMentor = session.mentorUserId.toString() === userId;
    const isStudent = session.studentUserId.toString() === userId;

    if (!isMentor && !isStudent) {
      throw new ForbiddenError('Only session participants can complete this session.');
    }

    session.status = SessionStatus.COMPLETED;
    if (isMentor && notes) {
      session.mentorNotes = notes;
    } else if (isStudent && notes) {
      session.studentNotes = notes;
    }
    await session.save();

    await MentorshipModel.findByIdAndUpdate(session.mentorshipId, {
      lastActivityAt: new Date(),
    });

    // Notify both to submit feedback
    await NotificationModel.create({
      recipientId: session.studentUserId,
      type: 'FEEDBACK',
      title: 'Session Completed - Feedback Requested',
      message: `Your session "${session.title}" is marked complete. Please share your feedback!`,
      link: `/student/mentorships/${session.mentorshipId}`,
    });

    return session;
  }
}
