import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('1. Authentication & Authorization Test Suite', () => {
  const timestamp = Date.now();
  const testStudentEmail = `test.student.${timestamp}@student.edu`;
  const testPassword = 'Password123!';

  it('A1. Successfully registers a new student', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register-student')
      .send({
        email: testStudentEmail,
        password: testPassword,
        fullName: 'Test Automation Student',
        degree: 'B.S. Software Engineering',
        department: 'Computer Science',
        academicYear: 'Senior',
        currentSemester: 8,
        skills: ['TypeScript', 'Express', 'React'],
        targetIndustries: ['Software Technology'],
        targetJobRoles: ['Software Engineer'],
        careerGoals: ['Full stack engineer role'],
        preferredMentoringTopics: ['System Design'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testStudentEmail);
    expect(res.body.data.user.role).toBe('STUDENT');
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('A2. Rejects duplicate email registration with 409 Conflict', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register-student')
      .send({
        email: testStudentEmail,
        password: testPassword,
        fullName: 'Duplicate Student',
        degree: 'B.S. CS',
        department: 'CS',
        academicYear: 'Senior',
        currentSemester: 8,
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('A3. Successfully logs in with valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testStudentEmail,
        password: testPassword,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('A4. Rejects login with invalid password with 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testStudentEmail,
        password: 'WrongPassword!',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('A5. Denies access to protected endpoint without token with 401 Unauthorized', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('A6. Denies student access to admin-only endpoint with 403 Forbidden', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testStudentEmail, password: testPassword });

    const studentToken = loginRes.body.data.token;

    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });
});
