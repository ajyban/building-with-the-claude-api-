import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

async function main(): Promise<void> {
  const client = new Anthropic({
    apiKey: process.env["ANTHROPIC_API_KEY"],
    baseURL: process.env["ANTHROPIC_BASE_URL"]
  });

  const message = await client.messages.create({
    max_tokens: 1024,
    messages: [{ role: "user", content: "Hello, Claude" }],
    model: "claude-opus-4-8"
  });

  for (const block of message.content) {
    if (block.type === "text") {
      console.log(block.text);
    }
  }
}

void main();