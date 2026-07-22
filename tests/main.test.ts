import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createMessageMock } = vi.hoisted(() => ({
  createMessageMock: vi.fn()
}));

vi.mock('@anthropic-ai/sdk', async () => {
  return {
    default: class {
      public messages = {
        create: createMessageMock
      };
    }
  };
});

import { sendMessageToClaude } from '../main';

describe('sendMessageToClaude', () => {
  beforeEach(() => {
    createMessageMock.mockReset();
    createMessageMock.mockResolvedValue({
      content: [{ type: 'text', text: 'Hello there!' }]
    });
  });

  it('sends the system prompt and conversation history in the expected shape', async () => {
    const history = [
      { role: 'user' as const, content: 'Hi there' },
      { role: 'assistant' as const, content: 'Hello!' }
    ];

    const reply = await sendMessageToClaude(history);

    expect(createMessageMock).toHaveBeenCalledWith(expect.objectContaining({
      max_tokens: 1024,
      model: 'claude-opus-4-8',
      system: 'You are a friendly chat assistant. Keep replies concise, natural, and conversational. Avoid long paragraphs and favor short, helpful responses.',
      messages: [
        { role: 'user', content: 'Hi there' },
        { role: 'assistant', content: 'Hello!' }
      ]
    }));
    expect(reply).toBe('Hello there!');
  });
});
