import { vi, describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';

// Declare mock fn in hoisted scope so vi.mock factory can access it
const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}));

vi.mock('@anthropic-ai/sdk', () => ({
  default: class MockAnthropic {
    constructor() {
      this.messages = { create: mockCreate };
    }
  },
}));

import app from '../src/app.js';
import * as db from '../src/db.js';

let noteId;

beforeEach(async () => {
  db.clear();
  mockCreate.mockReset();

  const note = await db.create({
    title: 'Machine Learning Overview',
    content:
      'Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed. It focuses on developing computer programs that can access data and use it to learn for themselves. The process begins with observations or data, such as examples, direct experience, or instruction, in order to look for patterns in data and make better decisions in the future.',
  });
  noteId = note.id;

  // Return a valid summary response by default
  mockCreate.mockResolvedValue({
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          summary:
            'An overview of machine learning as a subset of AI that enables systems to learn from data and experience.',
          key_points: [
            'ML is a subset of artificial intelligence',
            'Systems learn from experience without explicit programming',
            'Uses data patterns for better decision-making',
          ],
        }),
      },
    ],
  });
});

describe('Exercise 3: Fix the LLM summarization', () => {
  it('should use an appropriate temperature for summarization (<= 0.5)', async () => {
    await request(app).post(`/notes/${noteId}/summarize`);

    expect(mockCreate).toHaveBeenCalledOnce();
    const callArgs = mockCreate.mock.calls[0][0];
    expect(callArgs.temperature).toBeLessThanOrEqual(0.5);
  });

  it('should set a reasonable max_tokens limit (<= 1024)', async () => {
    await request(app).post(`/notes/${noteId}/summarize`);

    const callArgs = mockCreate.mock.calls[0][0];
    expect(callArgs.max_tokens).toBeLessThanOrEqual(1024);
  });

  it('should send only the note content in the prompt, not metadata', async () => {
    await request(app).post(`/notes/${noteId}/summarize`);

    const callArgs = mockCreate.mock.calls[0][0];
    const prompt = callArgs.messages[0].content;

    // Should not leak internal fields
    expect(prompt).not.toContain('createdAt');
    expect(prompt).not.toContain('updatedAt');
    expect(prompt).not.toContain(noteId);

    // Should contain the actual content
    expect(prompt).toContain('Machine learning');
  });

  it('should include clear summarization instructions in the prompt', async () => {
    await request(app).post(`/notes/${noteId}/summarize`);

    const callArgs = mockCreate.mock.calls[0][0];
    const prompt = callArgs.messages[0].content;

    expect(prompt).toMatch(/summar/i);
  });

  it('should request JSON output format in the prompt', async () => {
    await request(app).post(`/notes/${noteId}/summarize`);

    const callArgs = mockCreate.mock.calls[0][0];
    const prompt = callArgs.messages[0].content;

    expect(prompt).toMatch(/json/i);
  });

  it('should return a properly structured response', async () => {
    const res = await request(app).post(`/notes/${noteId}/summarize`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('summary');
    expect(res.body).toHaveProperty('key_points');
    expect(Array.isArray(res.body.key_points)).toBe(true);
  });

  it('should handle invalid JSON from the LLM without crashing', async () => {
    // LLM returns plain text instead of JSON on first call, valid JSON on retry
    mockCreate
      .mockResolvedValueOnce({
        content: [{ type: 'text', text: 'Here is a summary of the note about machine learning...' }],
      })
      .mockResolvedValueOnce({
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              summary: 'ML overview',
              key_points: ['ML is a subset of AI'],
            }),
          },
        ],
      });

    const res = await request(app).post(`/notes/${noteId}/summarize`);

    // Should recover — either retry and succeed, or return a structured fallback
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('summary');
    expect(res.body).toHaveProperty('key_points');
  });

  it('should truncate very long content before sending to the LLM', async () => {
    const longNote = await db.create({
      title: 'Very Long Note',
      content: 'This is important context. '.repeat(2000), // ~52,000 characters
    });

    await request(app).post(`/notes/${longNote.id}/summarize`);

    expect(mockCreate).toHaveBeenCalled();
    const callArgs = mockCreate.mock.calls[0][0];
    const prompt = callArgs.messages[0].content;

    // Should not send the full 52k characters to the LLM
    expect(prompt.length).toBeLessThan(10000);
    // Should still contain the beginning of the content
    expect(prompt).toContain('This is important context');
  });
});
