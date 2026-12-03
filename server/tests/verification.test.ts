import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { UserModel } from '../src/models/User';
import { AlumnusProfileModel } from '../src/models/AlumnusProfile';
import { VerificationRequestModel } from '../src/models/VerificationRequest';
import { UserRole, AccountStatus, VerificationStatus, MentoringStatus } from '../src/types';

const app = createApp();

describe('2. Alumni Verification Workflow Test Suite', () => {
  let officerToken: string;
  let studentToken: string;
  let unverifiedRequestId: string;
  let unverifiedAlumnusName: string;

  it('V1. Authenticates Alumni Officer and Student, sets up pending alumnus', async () => {
    const officerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'officer@university.edu', password: 'Password123!' });
    expect(officerLogin.status).toBe(200);
    officerToken = officerLogin.body.data.token;

    const studentLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex.chen@student.edu', password: 'Password123!' });
    expect(studentLogin.status).toBe(200);
    studentToken = studentLogin.body.data.token;

    // Create a fresh unverified alumnus for test isolation
    const ts = Date.now();
    unverifiedAlumnusName = `Test Pending Alumnus ${ts}`;
    const unverifiedUser = await UserModel.create({
      email: `pending.alumnus.${ts}@alumni.edu`,
      passwordHash: 'dummyhash',
      role: UserRole.ALUMNI_MENTOR,
      fullName: unverifiedAlumnusName,
      status: AccountStatus.PENDING_VERIFICATION,
      isVerifiedAlumni: false,
    });

    const unverifiedProfile = await AlumnusProfileModel.create({
      userId: unverifiedUser._id,
      fullName: unverifiedAlumnusName,
      graduationYear: 2022,
      degree: 'B.S. CS',
      department: 'CS',
      currentRole: 'Software Developer',
      currentCompany: 'NextGen Systems',
      industry: 'Software Technology',
      yearsOfExperience: 2,
      bio: 'Junior engineer seeking mentorship verification.',
      maxConcurrentMentees: 2,
      currentMenteesCount: 0,
      mentoringStatus: MentoringStatus.AVAILABLE,
      isVerified: false,
      verificationStatus: VerificationStatus.PENDING,
      institutionalId: `INST-${ts}`,
    });

    const reqDoc = await VerificationRequestModel.create({
      alumnusProfileId: unverifiedProfile._id,
      userId: unverifiedUser._id,
      fullName: unverifiedAlumnusName,
      institutionalId: `INST-${ts}`,
      degree: 'B.S. CS',
      department: 'CS',
      graduationYear: 2022,
      currentCompany: 'NextGen Systems',
      currentRole: 'Software Developer',
      documentNote: 'Transcript attached.',
      status: VerificationStatus.PENDING,
    });

    unverifiedRequestId = reqDoc._id.toString();
  });

  it('V2. Officer retrieves pending verification queue containing the test request', async () => {
    const res = await request(app)
      .get('/api/v1/verification-requests?status=PENDING')
      .set('Authorization', `Bearer ${officerToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    const found = res.body.data.some((r: any) => r._id === unverifiedRequestId);
    expect(found).toBe(true);
  });

  it('V3. Prevents student from reviewing verification requests with 403 Forbidden', async () => {
    const res = await request(app)
      .patch(`/api/v1/verification-requests/${unverifiedRequestId}/decision`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        decision: 'APPROVED',
        reason: 'Attempted unauthorized self-approval',
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('V4. Unverified alumnus is excluded from student mentor search results', async () => {
    const res = await request(app)
      .get(`/api/v1/mentors?search=${encodeURIComponent(unverifiedAlumnusName)}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    const found = res.body.data.some((m: any) => m.fullName === unverifiedAlumnusName);
    expect(found).toBe(false);
  });

  it('V5. Officer approves alumni verification request', async () => {
    const res = await request(app)
      .patch(`/api/v1/verification-requests/${unverifiedRequestId}/decision`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        decision: 'APPROVED',
        reason: 'Verified graduation records with University Registrar.',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('APPROVED');

    // Confirm that the alumnus now appears in verified list
    const checkAlumnus = await request(app)
      .get(`/api/v1/mentors?search=${encodeURIComponent(unverifiedAlumnusName)}`)
      .set('Authorization', `Bearer ${studentToken}`);
    const nowFound = checkAlumnus.body.data.some((m: any) => m.fullName === unverifiedAlumnusName);
    expect(nowFound).toBe(true);
  });
});
