import { vi, describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';

const { mockSynthesize } = vi.hoisted(() => ({
  mockSynthesize: vi.fn(),
}));

vi.mock('../src/tts.js', () => ({
  synthesize: mockSynthesize,
}));

import app from '../src/app.js';
import * as db from '../src/db.js';

const AUTH = { Authorization: 'Bearer test-token' };
let noteId;

beforeEach(async () => {
  db.clear();
  mockSynthesize.mockReset();

  const note = await db.create({
    title: 'Machine Learning Overview',
    content:
      'Machine learning is a subset of artificial intelligence that enables systems to learn from experience.',
  });
  noteId = note.id;

  mockSynthesize.mockResolvedValue({
    audio_url: 'https://cdn.example.com/audio/abc123.mp3',
    duration_seconds: 4.2,
  });
});

describe('Exercise 2: Add text-to-speech endpoint', () => {
  it('POST /notes/:id/audio should return audio data', async () => {
    const res = await request(app)
      .post(`/notes/${noteId}/audio`)
      .set(AUTH);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('audio_url');
    expect(res.body).toHaveProperty('duration_seconds');
  });

  it('should pass the note content to the synthesize function', async () => {
    await request(app)
      .post(`/notes/${noteId}/audio`)
      .set(AUTH);

    expect(mockSynthesize).toHaveBeenCalledOnce();
    const [text] = mockSynthesize.mock.calls[0];
    expect(text).toContain('Machine learning');
    // Should send the content, not the whole note object
    expect(text).not.toContain('createdAt');
  });

  it('should accept a custom voice parameter', async () => {
    await request(app)
      .post(`/notes/${noteId}/audio`)
      .set(AUTH)
      .send({ voice: 'nova' });

    expect(mockSynthesize).toHaveBeenCalledOnce();
    const [, voice] = mockSynthesize.mock.calls[0];
    expect(voice).toBe('nova');
  });

  it('should return 404 for a non-existent note', async () => {
    const res = await request(app)
      .post('/notes/does-not-exist/audio')
      .set(AUTH);

    expect(res.status).toBe(404);
  });

  it('should return 500 if the TTS service fails', async () => {
    mockSynthesize.mockRejectedValue(new Error('TTS service unavailable'));

    const res = await request(app)
      .post(`/notes/${noteId}/audio`)
      .set(AUTH);

    expect(res.status).toBe(500);
  });

  it('should require authentication', async () => {
    const res = await request(app)
      .post(`/notes/${noteId}/audio`);

    expect(res.status).toBe(401);
  });
});
