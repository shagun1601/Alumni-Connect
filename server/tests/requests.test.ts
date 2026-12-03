import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { UserModel } from '../src/models/User';
import { AlumnusProfileModel } from '../src/models/AlumnusProfile';
import { StudentProfileModel } from '../src/models/StudentProfile';
import { MentorshipRequestModel } from '../src/models/MentorshipRequest';
import { AuthService } from '../src/services/auth.service';
import { UserRole, AccountStatus, VerificationStatus, MentoringStatus } from '../src/types';

const app = createApp();

describe('4. Mentorship Request Lifecycle Test Suite', () => {
  let studentToken: string;
  let mentorToken: string;
  let otherMentorToken: string;
  let testMentorProfileId: string;
  let createdRequestId: string;

  it('R1. Sets up fresh student and mentors for request tests', async () => {
    const ts = Date.now();

    // 1. Fresh Student
    const studentUser = await UserModel.create({
      email: `req.student.${ts}@student.edu`,
      passwordHash: 'dummyhash',
      role: UserRole.STUDENT,
      fullName: `Request Test Student ${ts}`,
      status: AccountStatus.ACTIVE,
    });
    await StudentProfileModel.create({
      userId: studentUser._id,
      degree: 'B.S. CS',
      department: 'CS',
      academicYear: 'Senior',
      currentSemester: 8,
    });
    studentToken = AuthService.generateToken(studentUser);

    // 2. Fresh Target Mentor
    const mentorUser = await UserModel.create({
      email: `req.mentor.${ts}@alumni.edu`,
      passwordHash: 'dummyhash',
      role: UserRole.ALUMNI_MENTOR,
      fullName: `Request Target Mentor ${ts}`,
      status: AccountStatus.ACTIVE,
      isVerifiedAlumni: true,
    });
    const mentorProfile = await AlumnusProfileModel.create({
      userId: mentorUser._id,
      fullName: mentorUser.fullName,
      graduationYear: 2017,
      degree: 'B.S. CS',
      department: 'CS',
      currentRole: 'Lead Product Architect',
      currentCompany: 'FinTech Leaders',
      industry: 'Financial Technology',
      yearsOfExperience: 7,
      bio: 'FinTech lead architect with experience in high volume payment rails.',
      maxConcurrentMentees: 3,
      currentMenteesCount: 0,
      mentoringStatus: MentoringStatus.AVAILABLE,
      isVerified: true,
      verificationStatus: VerificationStatus.APPROVED,
    });
    testMentorProfileId = mentorProfile._id.toString();
    mentorToken = AuthService.generateToken(mentorUser);

    // 3. Unrelated Mentor
    const otherMentorUser = await UserModel.create({
      email: `unrelated.mentor.${ts}@alumni.edu`,
      passwordHash: 'dummyhash',
      role: UserRole.ALUMNI_MENTOR,
      fullName: `Other Mentor ${ts}`,
      status: AccountStatus.ACTIVE,
      isVerifiedAlumni: true,
    });
    otherMentorToken = AuthService.generateToken(otherMentorUser);
  });

  it('R2. Student creates a valid mentorship request', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        mentorId: testMentorProfileId,
        objective: 'Guidance on breaking into FinTech product management and passing APM product case interviews.',
        targetTopics: ['Product Strategy', 'FinTech'],
        preferredSchedule: 'Evenings',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.expiresAt).toBeDefined();
    createdRequestId = res.body.data._id;
  });

  it('R3. Rejects duplicate active request to the same mentor with 409 Conflict', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        mentorId: testMentorProfileId,
        objective: 'Duplicate mentorship attempt to the same mentor.',
        targetTopics: ['Product Strategy'],
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('R4. Rejects request acceptance by an unauthorized user with 403 Forbidden', async () => {
    const res = await request(app)
      .patch(`/api/v1/requests/${createdRequestId}/accept`)
      .set('Authorization', `Bearer ${otherMentorToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('R5. Rejects acceptance of an expired request with 400 Bad Request', async () => {
    await MentorshipRequestModel.findByIdAndUpdate(createdRequestId, {
      expiresAt: new Date(Date.now() - 10000),
    });

    const res = await request(app)
      .patch(`/api/v1/requests/${createdRequestId}/accept`)
      .set('Authorization', `Bearer ${mentorToken}`);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('expired');

    // Reset expiry date for acceptance test
    await MentorshipRequestModel.findByIdAndUpdate(createdRequestId, {
      status: 'PENDING',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
  });

  it('R6. Mentor successfully accepts the request, creating mentorship and incrementing mentee count', async () => {
    const res = await request(app)
      .patch(`/api/v1/requests/${createdRequestId}/accept`)
      .set('Authorization', `Bearer ${mentorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.request.status).toBe('ACCEPTED');
    expect(res.body.data.mentorship).toBeDefined();
    expect(res.body.data.mentorship.status).toBe('ACTIVE');

    const updatedMentor = await AlumnusProfileModel.findById(testMentorProfileId);
    expect(updatedMentor!.currentMenteesCount).toBe(1);
  });
});
