import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { UserModel } from '../src/models/User';
import { AlumnusProfileModel } from '../src/models/AlumnusProfile';
import { StudentProfileModel } from '../src/models/StudentProfile';
import { MentorshipRequestModel } from '../src/models/MentorshipRequest';
import { MentoringStatus, UserRole, AccountStatus, VerificationStatus, RequestStatus } from '../src/types';
import { AuthService } from '../src/services/auth.service';

const app = createApp();

describe('5. Mentor Capacity Concurrency Safety Test Suite', () => {
  it('C1. Prevents concurrent acceptance requests from exceeding maximum capacity', async () => {
    // Setup a mentor with capacity strictly = 1
    const mentorUser = await UserModel.create({
      email: `concurrency.mentor.${Date.now()}@alumni.edu`,
      passwordHash: 'dummyhash',
      role: UserRole.ALUMNI_MENTOR,
      fullName: 'Concurrent Test Mentor',
      status: AccountStatus.ACTIVE,
      isVerifiedAlumni: true,
    });

    const mentorProfile = await AlumnusProfileModel.create({
      userId: mentorUser._id,
      fullName: mentorUser.fullName,
      graduationYear: 2018,
      degree: 'B.S. CS',
      department: 'CS',
      currentRole: 'Principal Architect',
      currentCompany: 'HighScale Tech',
      industry: 'Software Technology',
      yearsOfExperience: 8,
      bio: 'High concurrency stress testing mentor.',
      maxConcurrentMentees: 1, // STRICT LIMIT: Only 1 mentee permitted!
      currentMenteesCount: 0,
      mentoringStatus: MentoringStatus.AVAILABLE,
      isVerified: true,
      verificationStatus: VerificationStatus.APPROVED,
    });

    const mentorToken = AuthService.generateToken(mentorUser);

    // Create 5 different students and 5 pending requests
    const requestIds: string[] = [];
    for (let i = 1; i <= 5; i++) {
      const student = await UserModel.create({
        email: `student.concurrent.${i}.${Date.now()}@student.edu`,
        passwordHash: 'dummyhash',
        role: UserRole.STUDENT,
        fullName: `Candidate Student ${i}`,
        status: AccountStatus.ACTIVE,
      });

      const studentProfile = await StudentProfileModel.create({
        userId: student._id,
        degree: 'B.S. CS',
        department: 'CS',
        academicYear: 'Senior',
        currentSemester: 8,
      });

      const mentorshipReq = await MentorshipRequestModel.create({
        studentUserId: student._id,
        studentProfileId: studentProfile._id,
        mentorProfileId: mentorProfile._id,
        mentorUserId: mentorUser._id,
        objective: `Candidate ${i} asking for mentorship spot.`,
        targetTopics: ['Concurrency'],
        status: RequestStatus.PENDING,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      requestIds.push(mentorshipReq._id.toString());
    }

    // Fire 5 acceptance requests concurrently at the exact same moment!
    const responses = await Promise.all(
      requestIds.map((reqId) =>
        request(app)
          .patch(`/api/v1/requests/${reqId}/accept`)
          .set('Authorization', `Bearer ${mentorToken}`)
      )
    );

    const successfulAcceptances = responses.filter((r) => r.status === 200);
    const rejectedAcceptances = responses.filter((r) => r.status === 409);

    // CRITICAL ASSERTION: Exactly 1 acceptance must succeed!
    expect(successfulAcceptances.length).toBe(1);
    // All 4 competing requests must be rejected with 409 Conflict
    expect(rejectedAcceptances.length).toBe(4);

    // CRITICAL ASSERTION: Final persisted mentee count in MongoDB MUST NEVER EXCEED 1!
    const updatedMentor = await AlumnusProfileModel.findById(mentorProfile._id);
    expect(updatedMentor!.currentMenteesCount).toBe(1);
    expect(updatedMentor!.mentoringStatus).toBe(MentoringStatus.FULL);
  });
});
