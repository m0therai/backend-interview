import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import * as db from '../src/db.js';

const AUTH = { Authorization: 'Bearer test-token' };

beforeEach(async () => {
  db.clear();

  // Seed 25 notes so there's enough data for pagination to matter
  for (let i = 1; i <= 25; i++) {
    await db.create({
      title: `Note ${i}`,
      content: `Content for note ${i}`,
    });
  }
});

describe('Exercise 4: Production Readiness (Bonus)', () => {
  describe('Pagination', () => {
    it('GET /notes should return paginated response with metadata', async () => {
      const res = await request(app).get('/notes?limit=5&offset=0');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('total', 25);
      expect(res.body).toHaveProperty('limit', 5);
      expect(res.body).toHaveProperty('offset', 0);
      expect(res.body.data).toHaveLength(5);
    });

    it('should return the correct slice of notes', async () => {
      const all = await request(app).get('/notes?limit=100&offset=0');
      const page = await request(app).get('/notes?limit=3&offset=2');

      expect(page.body.data).toHaveLength(3);
      expect(page.body.data[0].title).toBe(all.body.data[2].title);
    });

    it('should default to limit=20 and offset=0', async () => {
      const res = await request(app).get('/notes');

      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('total', 25);
      expect(res.body.limit).toBe(20);
      expect(res.body.offset).toBe(0);
      expect(res.body.data).toHaveLength(20);
    });

    it('should handle offset beyond available notes', async () => {
      const res = await request(app).get('/notes?limit=10&offset=100');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.total).toBe(25);
    });
  });

  describe('Input validation', () => {
    it('POST /notes should reject content longer than 10,000 characters', async () => {
      const res = await request(app)
        .post('/notes')
        .set(AUTH)
        .send({ title: 'Huge Note', content: 'x'.repeat(10001) });

      expect(res.status).toBe(400);
    });

    it('POST /notes should reject whitespace-only titles', async () => {
      const res = await request(app)
        .post('/notes')
        .set(AUTH)
        .send({ title: '   ', content: 'Some content' });

      expect(res.status).toBe(400);
    });
  });
});
