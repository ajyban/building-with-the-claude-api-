const form = document.getElementById('chat-form') as HTMLFormElement | null;
const input = document.getElementById('message-input') as HTMLInputElement | null;
const messages = document.getElementById('messages') as HTMLElement | null;

if (form && input && messages) {
  const sessionId = 'session-' + Math.random().toString(36).slice(2, 10);
  const messageList = messages;

  function appendMessage(role: 'user' | 'assistant', text: string): void {
    const row = document.createElement('div');
    row.className = `message-row ${role}`;

    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${role}`;

    const label = document.createElement('div');
    label.className = 'message-label';
    label.textContent = role === 'user' ? 'You' : 'Claude';

    const textNode = document.createElement('p');
    textNode.textContent = text;

    bubble.appendChild(label);
    bubble.appendChild(textNode);
    row.appendChild(bubble);
    messageList.appendChild(row);
    messageList.scrollTop = messageList.scrollHeight;
  }

  function showTypingIndicator(): HTMLDivElement {
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';
    messageList.appendChild(indicator);
    messageList.scrollTop = messageList.scrollHeight;
    return indicator;
  }

  form.addEventListener('submit', async (event: Event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    appendMessage('user', text);
    input.value = '';

    const button = form.querySelector('button') as HTMLButtonElement | null;
    if (button) {
      button.disabled = true;
    }

    const typingIndicator = showTypingIndicator();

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

      typingIndicator.remove();
      appendMessage('assistant', data.reply || '');
    } catch (error) {
      typingIndicator.remove();
      appendMessage('assistant', error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      if (button) {
        button.disabled = false;
      }
      input.focus();
    }
  });
}
