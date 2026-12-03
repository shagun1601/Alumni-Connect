import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('3. Explainable Matching Engine Test Suite', () => {
  let studentToken: string;

  it('M1. Logs in as Student (Alex Chen - Target: Software Engineering & Full-Stack)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex.chen@student.edu', password: 'Password123!' });

    expect(res.status).toBe(200);
    studentToken = res.body.data.token;
  });

  it('M2. Ranks relevant software technology mentors above unrelated mentors', async () => {
    const res = await request(app)
      .get('/api/v1/matching/recommendations')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);

    const topRecommendation = res.body.data[0];
    expect(topRecommendation.score).toBeGreaterThanOrEqual(70);
    expect(topRecommendation.explanation).toBeDefined();
    expect(topRecommendation.breakdown).toBeDefined();
    expect(topRecommendation.breakdown.careerGoalsScore).toBeDefined();
    expect(topRecommendation.breakdown.skillsScore).toBeDefined();

    // Verify results are strictly ordered descending by score
    for (let i = 0; i < res.body.data.length - 1; i++) {
      expect(res.body.data[i].score).toBeGreaterThanOrEqual(res.body.data[i + 1].score);
    }
  });

  it('M3. Excludes paused mentors from recommendations', async () => {
    const res = await request(app)
      .get('/api/v1/matching/recommendations')
      .set('Authorization', `Bearer ${studentToken}`);

    // Kenji Sato was seeded with status: PAUSED
    const pausedFound = res.body.data.some((item: any) => item.mentor.fullName === 'Kenji Sato');
    expect(pausedFound).toBe(false);
  });

  it('M4. Excludes full capacity mentors from recommendations', async () => {
    const res = await request(app)
      .get('/api/v1/matching/recommendations')
      .set('Authorization', `Bearer ${studentToken}`);

    // Derrick Vance was seeded with status: FULL
    const fullFound = res.body.data.some((item: any) => item.mentor.fullName === 'Derrick Vance');
    expect(fullFound).toBe(false);
  });

  it('M5. Match explanation transparently reflects matching parameters', async () => {
    const res = await request(app)
      .get('/api/v1/matching/recommendations')
      .set('Authorization', `Bearer ${studentToken}`);

    const rohan = res.body.data.find((item: any) => item.mentor.fullName === 'Rohan Mehta');
    if (rohan) {
      expect(rohan.explanation).toContain('Software Technology');
      expect(rohan.score).toBeGreaterThan(60);
    }
  });
});
