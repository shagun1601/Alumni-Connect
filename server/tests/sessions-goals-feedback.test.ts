import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('7. Sessions, Goals, Feedback & Messaging Test Suite', () => {
  let studentToken: string;
  let mentorToken: string;
  let activeMentorshipId: string;
  let scheduledSessionId: string;
  let testGoalId: string;

  it('S1. Authenticates participants and locates active mentorship', async () => {
    const studentLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex.chen@student.edu', password: 'Password123!' });
    studentToken = studentLogin.body.data.token;

    const mentorLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'rohan.mehta@alumni.edu', password: 'Password123!' });
    mentorToken = mentorLogin.body.data.token;

    const mentorshipsRes = await request(app)
      .get('/api/v1/mentorships')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(mentorshipsRes.status).toBe(200);
    expect(mentorshipsRes.body.data.length).toBeGreaterThan(0);
    activeMentorshipId = mentorshipsRes.body.data[0]._id;
  });

  it('S2. Schedules a new session successfully', async () => {
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post(`/api/v1/mentorships/${activeMentorshipId}/sessions`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Mock Technical Interview',
        agenda: 'Data structures & algorithms mock interview on binary search trees.',
        scheduledAt: futureDate,
        durationMinutes: 45,
        meetingUrl: 'https://meet.google.com/test-session-123',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('SCHEDULED');
    scheduledSessionId = res.body.data._id;
  });

  it('S3. Rejects overlapping session due to schedule conflict with 409 Conflict', async () => {
    const overlappingDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 10 * 60000).toISOString(); // 10 mins into previous session
    const res = await request(app)
      .post(`/api/v1/mentorships/${activeMentorshipId}/sessions`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Conflicting Double-Booked Session',
        scheduledAt: overlappingDate,
        durationMinutes: 45,
      });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/conflict|scheduled/i);
  });

  it('S4. Creates and tracks a mentoring Goal and Action Item', async () => {
    const goalRes = await request(app)
      .post(`/api/v1/mentorships/${activeMentorshipId}/goals`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        title: 'Complete 30 LeetCode Medium Problems',
        description: 'Focus on graphs, dynamic programming, and binary trees.',
      });

    expect(goalRes.status).toBe(201);
    testGoalId = goalRes.body.data._id;

    // Fetch goals
    const getGoalsRes = await request(app)
      .get(`/api/v1/mentorships/${activeMentorshipId}/goals`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(getGoalsRes.status).toBe(200);
    expect(getGoalsRes.body.data.some((g: any) => g._id === testGoalId)).toBe(true);
  });

  it('S5. Completes a session and submits post-session Feedback', async () => {
    // Complete session
    const completeRes = await request(app)
      .patch(`/api/v1/sessions/${scheduledSessionId}/status`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ status: 'COMPLETED' });

    expect(completeRes.status).toBe(200);

    // Submit feedback
    const feedbackRes = await request(app)
      .post(`/api/v1/mentorships/${activeMentorshipId}/feedback`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        sessionId: scheduledSessionId,
        overallRating: 5,
        communicationRating: 5,
        usefulnessRating: 5,
        goalProgressRating: 4,
        comments: 'Mock interview was realistic and highly informative.',
      });

    expect(feedbackRes.status).toBe(201);
    expect(feedbackRes.body.success).toBe(true);

    // Duplicate feedback rejection
    const duplicateFeedback = await request(app)
      .post(`/api/v1/mentorships/${activeMentorshipId}/feedback`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        sessionId: scheduledSessionId,
        overallRating: 5,
        communicationRating: 5,
        usefulnessRating: 5,
        goalProgressRating: 4,
      });

    expect(duplicateFeedback.status).toBe(409);
  });

  it('S6. Sends and retrieves in-platform messages between participants', async () => {
    const msgRes = await request(app)
      .post(`/api/v1/mentorships/${activeMentorshipId}/messages`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        content: 'Hi Rohan, I have updated my solutions for the graph algorithms!',
      });

    expect(msgRes.status).toBe(201);

    const getMsgRes = await request(app)
      .get(`/api/v1/mentorships/${activeMentorshipId}/messages`)
      .set('Authorization', `Bearer ${mentorToken}`);

    expect(getMsgRes.status).toBe(200);
    expect(getMsgRes.body.data.length).toBeGreaterThan(0);
  });

  it('S7. Blocks non-participants from reading/modifying sessions and handles regex search safely', async () => {
    const otherLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'priya.sharma@student.edu', password: 'Password123!' });
    const otherToken = otherLogin.body.data.token;

    const getSessRes = await request(app)
      .get(`/api/v1/mentorships/${activeMentorshipId}/sessions`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(getSessRes.status).toBe(403);

    const patchNotesRes = await request(app)
      .patch(`/api/v1/sessions/${scheduledSessionId}/notes`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ notes: 'Unauthorized overwrite attempt' });
    expect(patchNotesRes.status).toBe(403);

    const cancelRes = await request(app)
      .patch(`/api/v1/sessions/${scheduledSessionId}/status`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ status: 'CANCELLED' });
    expect(cancelRes.status).toBe(403);

    const officerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'officer@university.edu', password: 'Password123!' });
    const auditRes = await request(app)
      .post('/api/v1/admin/jobs/engagement-audit')
      .set('Authorization', `Bearer ${officerLogin.body.data.token}`);
    expect(auditRes.status).toBe(200);

    const searchRes = await request(app).get('/api/v1/mentors?search=C%2B%2B%28');
    expect(searchRes.status).toBe(200);
  });
});
