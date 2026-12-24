import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';

type ChatMessage = {
  name: string;
  text: string;
};

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8182/ws';

type ConnectionState = 'connecting' | 'open' | 'closed' | 'error';

type FallingTimmy = {id: number; left: number; size: number; duration: number; spin: number};

const TIMMY_IMAGE = '/timothee-chalamet.png';

export default function ChatRoom() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [name, setName] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [timmys, setTimmys] = useState<FallingTimmy[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const timmyIdRef = useRef(0);
  const messagesBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const box = messagesBoxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages]);

  useEffect(() => {
    let cancelled = false;
    let ws: WebSocket | null = null;
    let retryTimer: number | null = null;

    const connect = () => {
      if (cancelled) return;
      setConnectionState('connecting');
      ws = new WebSocket(CHAT_WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        setConnectionState('open');
        setMessages([]);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string) as ChatMessage;
          setMessages((prev) => [...prev, data]);
          if (/\btimmy\b/i.test(data.text)) {
            const id = timmyIdRef.current++;
            const left = -5 + Math.random() * 85;
            const size = 100 + Math.random() * 140;
            const duration = 3 + Math.random() * 3;
            const spin = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 540);
            setTimmys((prev) => [...prev, {id, left, size, duration, spin}]);
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onerror = () => {
        if (cancelled) return;
        setConnectionState('error');
      };

      ws.onclose = () => {
        if (cancelled) return;
        setConnectionState('closed');
        retryTimer = window.setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      ws?.close();
    };
  }, []);

  const join = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setName(trimmed);
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({name: 'System', text: `${trimmed} joined the chat.`}));
    }
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !name) return;
    const msg: ChatMessage = {name, text};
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
      <Link
        to="/"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          fontSize: 13,
          color: '#6b7280',
          textDecoration: 'none',
        }}
      >
        ← The Lookout
      </Link>
      <style>{`
        .chat-input::placeholder { color: #9ca3af; opacity: 1; }
        .timmy-fall {
          position: fixed;
          top: -280px;
          height: auto;
          z-index: 9999;
          pointer-events: none;
          animation-name: timmy-drop;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
        @keyframes timmy-drop {
          0% {
            transform: translateY(0) rotate(0deg);
          }
          100% {
            transform: translateY(calc(100vh + 360px)) rotate(var(--timmy-spin, 360deg));
          }
        }
      `}</style>
      {timmys.map((t) => (
        <img
          key={t.id}
          src={TIMMY_IMAGE}
          alt="Timothy Chalamet"
          className="timmy-fall"
          style={{
            left: `${t.left}%`,
            width: `${t.size}px`,
            animationDuration: `${t.duration}s`,
            ['--timmy-spin' as string]: `${t.spin}deg`,
          }}
          onAnimationEnd={() => setTimmys((prev) => prev.filter((x) => x.id !== t.id))}
        />
      ))}
      <h1 style={{fontSize: 'clamp(2rem, 6vw, 3.5rem)', margin: '0 0 12px'}}>Chat Room</h1>
      <p style={{marginTop: 0, color: '#374151'}}>Join the room and say hi.</p>

      <div
        ref={messagesBoxRef}
        style={{
          maxWidth: 520,
          margin: '32px auto',
          padding: '16px 20px',
          textAlign: 'left',
          background: '#1f2937',
          border: '1px solid #374151',
          borderRadius: 12,
          height: 320,
          overflowY: 'auto',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 14,
          color: '#f9fafb',
        }}
      >
        {connectionState !== 'open' && (
          <p style={{color: '#d1d5db'}}>
            Connection: {connectionState}
            {connectionState === 'connecting' ? ' (connecting…)' : ''}
          </p>
        )}
        {messages.length === 0 && connectionState === 'open' && (
          <p style={{color: '#9ca3af'}}>No messages yet.</p>
        )}
        {messages.map((m, i) => (
          <div key={i}>
            <strong>{m.name}:</strong> {m.text}
          </div>
        ))}
      </div>

      {!name ? (
        <div style={{marginTop: 24, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              display: 'flex',
              width: 'min(100%, 420px)',
              border: '1px solid #4b5563',
              borderRadius: 10,
              overflow: 'hidden',
              background: '#374151',
            }}
          >
            <input
              className="chat-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') join();
              }}
              placeholder="Enter your name to join"
              style={{
                flex: 1,
                minWidth: 0,
                padding: '10px 12px',
                fontSize: 16,
                border: 'none',
                outline: 'none',
                color: '#f9fafb',
                background: 'transparent',
              }}
            />
            <button
              type="button"
              onClick={join}
              style={{
                padding: '10px 16px',
                fontSize: 15,
                fontWeight: 700,
                color: '#ffffff',
                background: '#137a3a',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Join
            </button>
          </div>
        </div>
      ) : (
        <div style={{marginTop: 24, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              display: 'flex',
              width: 'min(100%, 520px)',
              border: '1px solid #4b5563',
              borderRadius: 10,
              overflow: 'hidden',
              background: '#374151',
            }}
          >
            <input
              className="chat-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') send();
              }}
              placeholder="Type a message..."
              style={{
                flex: 1,
                minWidth: 0,
                padding: '10px 12px',
                fontSize: 16,
                border: 'none',
                outline: 'none',
                color: '#f9fafb',
                background: 'transparent',
              }}
            />
            <button
              type="button"
              onClick={send}
              style={{
                padding: '10px 16px',
                fontSize: 15,
                fontWeight: 700,
                color: '#ffffff',
                background: '#137a3a',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}

      {name && <p style={{marginTop: 12, fontSize: 13, color: '#6b7280'}}>Chatting as {name}</p>}
    </main>
  );
}
