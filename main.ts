import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

export function createAnthropicClient(): Anthropic {
  return new Anthropic({
    apiKey: process.env["ANTHROPIC_API_KEY"],
    baseURL: process.env["ANTHROPIC_BASE_URL"]
  });
}

export const anthropicClient = createAnthropicClient();

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function sendMessageToClaude(history: ChatMessage[]): Promise<string> {
  const systemPrompt = "You are a friendly chat assistant. Keep replies concise, natural, and conversational. Avoid long paragraphs and favor short, helpful responses.";

  const message = await anthropicClient.messages.create({
    max_tokens: 1024,
    system: systemPrompt,
    messages: history.map((entry) => ({
      role: entry.role === 'assistant' ? 'assistant' as const : 'user' as const,
      content: entry.content
    })),
    model: "claude-opus-4-8"
  });

  return message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}

async function main(): Promise<void> {
  const reply = await sendMessageToClaude([
    { role: 'user', content: 'Hello, Claude' }
  ]);
  console.log(reply);
}

if (require.main === module) {
  void main();
}