import express, { Request, Response } from 'express';
import path from 'path';
import { sendMessageToClaude, type ChatMessage } from './main';

const app = express();
const port = process.env.PORT || 3000;
const publicDir = path.resolve(process.cwd(), 'public');
const distDir = path.resolve(process.cwd(), 'dist');
const chatHistory = new Map<string, ChatMessage[]>();

app.use(express.json());
app.use(express.static(publicDir));
app.get('/app.js', (_req, res) => {
  res.type('application/javascript');
  res.sendFile(path.join(distDir, 'public', 'app.js'));
});

app.post('/api/chat', async (req: Request, res: Response) => {
  const { message, sessionId } = req.body as { message?: string; sessionId?: string };

  if (!message || typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  try {
    const id = sessionId || 'default';
    const history = chatHistory.get(id) || [];
    const nextHistory: ChatMessage[] = [...history, { role: 'user', content: message }];

    const reply = await sendMessageToClaude(nextHistory);
    const assistantMessage: ChatMessage = { role: 'assistant', content: reply };

    chatHistory.set(id, [...nextHistory, assistantMessage]);
    res.json({ reply, sessionId: id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to get a response from Claude' });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
