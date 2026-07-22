import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import express from 'express';

const { sendMessageToClaudeMock } = vi.hoisted(() => ({
  sendMessageToClaudeMock: vi.fn()
}));

vi.mock('../main', async () => ({
  sendMessageToClaude: sendMessageToClaudeMock
}));

import { createApp } from '../server';

describe('POST /api/chat', () => {
  let app: express.Express;

  beforeEach(() => {
    sendMessageToClaudeMock.mockReset();
    app = createApp();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns a reply and stores the session history', async () => {
    sendMessageToClaudeMock.mockResolvedValue('Nice to meet you');

    const response = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello there', sessionId: 'session-1' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      reply: 'Nice to meet you',
      sessionId: 'session-1'
    });
    expect(sendMessageToClaudeMock).toHaveBeenCalledWith([
      { role: 'user', content: 'Hello there' }
    ]);
  });

  it('rejects empty messages', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({ message: '   ', sessionId: 'session-2' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Message is required' });
  });
});
