import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import * as db from '../src/db.js';

const AUTH = { Authorization: 'Bearer test-token' };

beforeEach(() => {
  db.clear();
});

describe('Exercise 1: Debug the API', () => {
  it('POST /notes should return the created note with an id', async () => {
    const res = await request(app)
      .post('/notes')
      .set(AUTH)
      .send({ title: 'My Note', content: 'Some content' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('My Note');
    expect(res.body.content).toBe('Some content');
  });

  it('POST /notes should persist the note for later retrieval', async () => {
    const createRes = await request(app)
      .post('/notes')
      .set(AUTH)
      .send({ title: 'Persist Test', content: 'Should be saved' });

    expect(createRes.status).toBe(201);
    const noteId = createRes.body.id;
    expect(noteId).toBeDefined();

    const getRes = await request(app).get(`/notes/${noteId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Persist Test');
  });

  it('GET /notes/:id should return 404 for a non-existent note', async () => {
    const res = await request(app).get('/notes/does-not-exist');

    expect(res.status).toBe(404);
  });

  it('DELETE /notes/:id should require authentication', async () => {
    const note = await db.create({ title: 'Secret', content: 'Delete me' });

    const res = await request(app).delete(`/notes/${note.id}`);
    // No auth header — should be rejected

    expect(res.status).toBe(401);
  });

  it('DELETE /notes/:id should work with valid auth', async () => {
    const note = await db.create({ title: 'To Remove', content: 'Bye' });

    const res = await request(app)
      .delete(`/notes/${note.id}`)
      .set(AUTH);

    expect(res.status).toBe(204);
  });
});
