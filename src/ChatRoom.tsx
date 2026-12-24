import {useEffect, useRef, useState} from 'react';

type ChatMessage = {
  name: string;
  text: string;
};

const CHAT_WS_URL =
  import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8182/ws';

export default function ChatRoom() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(CHAT_WS_URL);
    wsRef.current = ws;
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data as string) as ChatMessage;
        setMessages((prev) => [...prev, data]);
      } catch {
        // ignore malformed messages
      }
    };
    return () => {
      ws.close();
    };
  }, []);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const msg: ChatMessage = {name: 'You', text};
    wsRef.current?.send(JSON.stringify(msg));
    setDraft('');
  };

  return (
    <main
      style={{
        maxWidth: 760,
        margin: '6vh auto',
        padding: '0 1rem',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1 style={{fontSize: 'clamp(2rem, 6vw, 3.5rem)', margin: '0 0 12px'}}>Chat Room</h1>
      <p style={{marginTop: 0, color: '#374151'}}>Join the room and say hi.</p>

      <div
        style={{
          maxWidth: 520,
          margin: '32px auto',
          padding: '16px 20px',
          textAlign: 'left',
          background: '#f9fafb',
          border: '1px solid #e5e7eb',
          borderRadius: 12,
          minHeight: 200,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 14,
        }}
      >
        {messages.map((m, i) => (
          <div key={i}>
            <strong>{m.name}:</strong> {m.text}
          </div>
        ))}
      </div>

      <div style={{marginTop: 24, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap'}}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
          placeholder="Type a message..."
          style={{
            width: 'min(100%, 320px)',
            padding: '8px 12px',
            fontSize: 16,
            border: '1px solid #d1d5db',
            borderRadius: 8,
            color: '#111827',
          }}
        />
        <button
          type="button"
          onClick={send}
          style={{
            padding: '8px 20px',
            fontSize: 16,
            fontWeight: 700,
            color: '#ffffff',
            background: '#137a3a',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
          }}
        >
          Send
        </button>
      </div>
    </main>
  );
}
