const form = document.getElementById('chat-form') as HTMLFormElement | null;
const input = document.getElementById('message-input') as HTMLInputElement | null;
const messages = document.getElementById('messages') as HTMLElement | null;

if (form && input && messages) {
  const sessionId = 'session-' + Math.random().toString(36).slice(2, 10);

  function appendMessage(role: 'user' | 'assistant', text: string): void {
    const div = document.createElement('div');
    div.className = 'message';
    div.innerHTML = `<span class="${role}">${role === 'user' ? 'You' : 'Claude'}:</span> ${text}`;
    if (messages) {
      messages.appendChild(div);
    }
  }

  form.addEventListener('submit', async (event: Event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    appendMessage('user', text);
    input.value = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId })
      });

      const data = await response.json() as { reply?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      appendMessage('assistant', data.reply || '');
    } catch (error) {
      appendMessage('assistant', error instanceof Error ? error.message : 'Something went wrong');
    }
  });
}
