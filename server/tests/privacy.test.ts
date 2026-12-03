import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('6. Alumni Privacy Protection Test Suite (CRITICAL)', () => {
  let studentToken: string;
  let sampleMentorId: string;
  let activeMentorshipId: string;

  it('P1. Logs in as a student', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex.chen@student.edu', password: 'Password123!' });

    expect(res.status).toBe(200);
    studentToken = res.body.data.token;
  });

  it('P2. Verifies alumni email and phone numbers are absent in Mentor Directory results', async () => {
    const res = await request(app)
      .get('/api/v1/mentors')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    sampleMentorId = res.body.data[0].id;

    for (const mentor of res.body.data) {
      expect(mentor.email).toBeUndefined();
      expect(mentor.phoneNumber).toBeUndefined();
      expect(mentor.userId?.email).toBeUndefined();
      expect(mentor.userId?.phoneNumber).toBeUndefined();

      // Deep inspection of raw JSON body string
      const rawJson = JSON.stringify(mentor);
      expect(rawJson).not.toMatch(/"email"\s*:/i);
      expect(rawJson).not.toMatch(/"phoneNumber"\s*:/i);
    }
  });

  it('P3. Verifies alumni email and phone are absent in Individual Mentor Profile endpoint', async () => {
    const res = await request(app)
      .get(`/api/v1/mentors/${sampleMentorId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBeUndefined();
    expect(res.body.data.phoneNumber).toBeUndefined();

    const rawJson = JSON.stringify(res.body.data);
    expect(rawJson).not.toMatch(/"email"\s*:/i);
    expect(rawJson).not.toMatch(/"phoneNumber"\s*:/i);
  });

  it('P4. Verifies alumni email and phone are absent in Matching Recommendations', async () => {
    const res = await request(app)
      .get('/api/v1/matching/recommendations')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    for (const item of res.body.data) {
      expect(item.mentor.email).toBeUndefined();
      expect(item.mentor.phoneNumber).toBeUndefined();

      const rawJson = JSON.stringify(item.mentor);
      expect(rawJson).not.toMatch(/"email"\s*:/i);
      expect(rawJson).not.toMatch(/"phoneNumber"\s*:/i);
    }
  });

  it('P5. Verifies alumni email and phone are absent in Student Mentorship Relationships', async () => {
    const listRes = await request(app)
      .get('/api/v1/mentorships')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThan(0);
    activeMentorshipId = listRes.body.data[0]._id;

    const detailRes = await request(app)
      .get(`/api/v1/mentorships/${activeMentorshipId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(detailRes.status).toBe(200);

    const rawJson = JSON.stringify(detailRes.body.data);
    // Student should never see mentor email or phone anywhere in the mentorship payload
    const mentorSubDoc = detailRes.body.data.mentorProfileId;
    if (mentorSubDoc) {
      expect(mentorSubDoc.email).toBeUndefined();
      expect(mentorSubDoc.phoneNumber).toBeUndefined();
      expect(mentorSubDoc.institutionalId).toBeUndefined();
      expect(mentorSubDoc.verificationNotes).toBeUndefined();
    }
    const mentorUserDoc = detailRes.body.data.mentorUserId;
    if (mentorUserDoc) {
      expect(mentorUserDoc.email).toBeUndefined();
      expect(mentorUserDoc.phoneNumber).toBeUndefined();
    }
  });

  it('P6. Verifies alumni email and phone are absent in Student Requests List', async () => {
    const res = await request(app)
      .get('/api/v1/requests')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    for (const reqItem of res.body.data) {
      if (reqItem.mentorProfileId) {
        expect(reqItem.mentorProfileId.email).toBeUndefined();
        expect(reqItem.mentorProfileId.phoneNumber).toBeUndefined();
      }
    }
  });
});
