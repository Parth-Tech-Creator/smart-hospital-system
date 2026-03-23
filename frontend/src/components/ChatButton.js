import React, { useState } from 'react';
import ChatPanel from './ChatPanel';
import { useSocket } from '../context/SocketContext';

export default function ChatButton() {
  const [open, setOpen] = useState(false);
  const { notifications } = useSocket();

  return (
    <>
      {open && <ChatPanel onClose={() => setOpen(false)} />}

      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 999,
          width: 52, height: 52, borderRadius: '50%',
          background: open ? 'var(--surface2)' : 'var(--green)',
          border: open ? '1px solid var(--border)' : 'none',
          color: open ? 'var(--text-muted)' : '#000',
          cursor: 'pointer', transition: 'all 0.25s',
          display: open ? 'none' : 'flex',
          alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(0,229,160,0.3)',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
        </svg>

        {/* Unread badge */}
        {notifications.length > 0 && !open && (
          <div style={{
            position: 'absolute', top: 0, right: 0,
            width: 18, height: 18, borderRadius: '50%',
            background: 'var(--red)', color: '#fff',
            fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--bg)',
          }}>
            {notifications.length > 9 ? '9+' : notifications.length}
          </div>
        )}
      </button>
    </>
  );
}
