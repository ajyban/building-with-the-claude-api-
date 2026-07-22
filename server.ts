import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { sendMessageToClaude, type ChatMessage } from './main';

const chatHistory = new Map<string, ChatMessage[]>();

export function createApp() {
  const app = express();
  const publicDir = path.resolve(process.cwd(), 'public');
  const distDir = path.resolve(process.cwd(), 'dist');
  const logsDir = path.resolve(process.cwd(), 'logs');
  const logFile = path.join(logsDir, 'server.log');

  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }

  function appendLog(message: string): void {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, `[${timestamp}] ${message}\n`);
  }

  function logRequest(method: string, route: string, details?: string): void {
    appendLog(`${method} ${route}${details ? ` - ${details}` : ''}`);
  }

  app.use(express.json());
  app.use(express.static(publicDir));
  app.get('/app.js', (_req, res) => {
    logRequest('GET', '/app.js');
    res.type('application/javascript');
    res.sendFile(path.join(distDir, 'public', 'app.js'));
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const { message, sessionId } = req.body as { message?: string; sessionId?: string };

    if (!message || typeof message !== 'string' || !message.trim()) {
      logRequest('POST', '/api/chat', 'empty message');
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
      logRequest('POST', '/api/chat', `session=${id} length=${nextHistory.length}`);
      res.json({ reply, sessionId: id });
    } catch (error) {
      console.error(error);
      const entry = error instanceof Error ? error.message : 'Unknown error';
      logRequest('POST', '/api/chat', `error=${entry}`);
      res.status(500).json({ error: `Failed to get a response from Claude: ${entry}` });
    }
  });

  app.get('*', (_req, res) => {
    logRequest('GET', '/');
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    const startupMessage = `Server listening on http://localhost:${port}`;
    console.log(startupMessage);
    fs.appendFileSync(path.join(process.cwd(), 'logs', 'server.log'), `[${new Date().toISOString()}] ${startupMessage}\n`);
  });
}
