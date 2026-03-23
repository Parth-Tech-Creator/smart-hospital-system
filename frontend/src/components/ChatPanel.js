import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const API = 'http://localhost:5000/api';

function buildRoomId(userId, otherUserId, otherRole) {
  if (otherRole === 'receptionist') return `${userId}_receptionist`;
  const ids = [userId, otherUserId].sort();
  return `${ids[0]}_${ids[1]}`;
}

function RolePill({ role }) {
  const colors = { patient: 'var(--green)', doctor: 'var(--teal)', receptionist: 'var(--amber)' };
  return (
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: colors[role] || 'var(--text-muted)', background: `${colors[role]}18`, border: `1px solid ${colors[role]}40`, borderRadius: 3, padding: '2px 7px' }}>
      {role}
    </span>
  );
}

export default function ChatPanel({ onClose }) {
  const { user, token } = useAuth();
  const { socket, onlineUsers, notifications, clearNotifications } = useSocket();

  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('');
  const [unreadMap, setUnreadMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const currentRoomRef = useRef(null);

  // Fetch contacts
  useEffect(() => {
    setLoadingContacts(true);
    axios.get(`${API}/chat/contacts`)
      .then(r => setContacts(r.data.data))
      .catch(() => {})
      .finally(() => setLoadingContacts(false));
  }, []);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('receive_message', (msg) => {
      if (msg.roomId === currentRoomRef.current) {
        setMessages(prev => {
          if (prev.find(m => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      } else {
        // Increment unread for that room
        setUnreadMap(prev => ({ ...prev, [msg.roomId]: (prev[msg.roomId] || 0) + 1 }));
      }
    });

    socket.on('user_typing', ({ userName, isTyping }) => {
      if (isTyping) {
        setTypingUser(userName);
        setIsTyping(true);
      } else {
        setIsTyping(false);
        setTypingUser('');
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('user_typing');
    };
  }, [socket]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Select a contact
  const selectContact = useCallback(async (contact) => {
    setSelectedContact(contact);
    const roomId = buildRoomId(user._id, contact._id, contact.role);
    currentRoomRef.current = roomId;

    // Join socket room
    socket?.emit('join_room', roomId);

    // Load history
    setLoadingMessages(true);
    try {
      const res = await axios.get(`${API}/chat/room/${encodeURIComponent(roomId)}`);
      setMessages(res.data.data);
      // Clear unread for this room
      setUnreadMap(prev => ({ ...prev, [roomId]: 0 }));
    } catch { setMessages([]); }
    finally { setLoadingMessages(false); }
  }, [socket, user]);

  const sendMessage = () => {
    if (!input.trim() || !socket || !selectedContact) return;
    const roomId = buildRoomId(user._id, selectedContact._id, selectedContact.role);

    socket.emit('send_message', {
      roomId,
      content: input.trim(),
      receiverId: selectedContact.role !== 'receptionist' ? selectedContact._id : null,
      receiverRole: selectedContact.role,
    });

    setInput('');
    socket.emit('typing', { roomId, isTyping: false });
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!socket || !selectedContact) return;
    const roomId = buildRoomId(user._id, selectedContact._id, selectedContact.role);
    socket.emit('typing', { roomId, isTyping: true });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('typing', { roomId, isTyping: false });
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const isOnline = (contactId, contactRole) => {
    if (contactRole === 'receptionist') return true;
    return onlineUsers.includes(contactId?.toString());
  };

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.department || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentRoomId = selectedContact ? buildRoomId(user._id, selectedContact._id, selectedContact.role) : null;

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
      width: 760, height: 520,
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
      overflow: 'hidden',
      animation: 'slideUpChat 0.25s ease forwards',
    }}>

      {/* ── Header ── */}
      <div style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Messages</span>
          {notifications.length > 0 && (
            <div style={{ background: 'var(--red)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 600, borderRadius: 999, padding: '1px 7px', cursor: 'pointer' }} onClick={clearNotifications}>
              {notifications.length}
            </div>
          )}
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: 20, cursor: 'pointer', lineHeight: 1, padding: '0 4px' }}>✕</button>
      </div>

      {/* ── Body ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Contacts sidebar */}
        <div style={{ width: 240, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          {/* Search */}
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
            <input
              placeholder="Search…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ fontSize: 12, padding: '7px 10px', background: 'var(--surface3)', border: '1px solid var(--border)' }}
            />
          </div>

          {/* Contact list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingContacts ? (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', padding: '20px 14px', textAlign: 'center' }} className="animate-pulse">Loading…</p>
            ) : filteredContacts.length === 0 ? (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', padding: '20px 14px', textAlign: 'center' }}>No contacts found</p>
            ) : filteredContacts.map(contact => {
              const rid = buildRoomId(user._id, contact._id, contact.role);
              const unread = unreadMap[rid] || 0;
              const online = isOnline(contact._id, contact.role);
              const selected = selectedContact?._id === contact._id;

              return (
                <div key={contact._id} onClick={() => selectContact(contact)} style={{
                  padding: '12px 14px', cursor: 'pointer',
                  background: selected ? 'rgba(0,229,160,0.07)' : 'transparent',
                  borderLeft: selected ? '2px solid var(--green)' : '2px solid transparent',
                  transition: 'all 0.15s',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}
                  onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--surface2)'; }}
                  onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
                >
                  {/* Avatar */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: contact.role === 'doctor' ? 'rgba(0,201,212,0.15)' : contact.role === 'receptionist' ? 'rgba(245,166,35,0.15)' : 'rgba(0,229,160,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: contact.role === 'doctor' ? 'var(--teal)' : contact.role === 'receptionist' ? 'var(--amber)' : 'var(--green)' }}>
                      {contact.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: 9, height: 9, borderRadius: '50%', background: online ? 'var(--green)' : 'var(--text-dim)', border: '1.5px solid var(--surface)' }} />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: selected ? 'var(--green)' : 'var(--text)' }}>{contact.name}</p>
                      {unread > 0 && <div style={{ background: 'var(--red)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 600, borderRadius: 999, padding: '1px 6px', flexShrink: 0 }}>{unread}</div>}
                    </div>
                    <RolePill role={contact.role} />
                    {contact.department && <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 1 }}>{contact.department}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {!selectedContact ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--text-dim)' }}>
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', textAlign: 'center' }}>Select a contact to start chatting</p>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface2)', flexShrink: 0 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,229,160,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>
                  {selectedContact.name.charAt(0)}
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>{selectedContact.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <RolePill role={selectedContact.role} />
                    {selectedContact.department && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>{selectedContact.department}</span>}
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: isOnline(selectedContact._id, selectedContact.role) ? 'var(--green)' : 'var(--text-dim)' }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)' }}>{isOnline(selectedContact._id, selectedContact.role) ? 'Online' : 'Offline'}</span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {loadingMessages ? (
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }} className="animate-pulse">Loading messages…</p>
                ) : messages.length === 0 ? (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', textAlign: 'center' }}>No messages yet. Say hello! 👋</p>
                  </div>
                ) : messages.map(msg => {
                  const isMine = msg.senderId?.toString() === user._id?.toString();
                  return (
                    <div key={msg._id} style={{ display: 'flex', flexDirection: isMine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                      {!isMine && (
                        <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', flexShrink: 0 }}>
                          {msg.senderName.charAt(0)}
                        </div>
                      )}
                      <div style={{ maxWidth: '68%' }}>
                        {!isMine && (
                          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', marginBottom: 3, letterSpacing: '0.05em' }}>{msg.senderName}</p>
                        )}
                        <div style={{
                          padding: '9px 13px',
                          borderRadius: isMine ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
                          background: isMine ? 'var(--green)' : 'var(--surface3)',
                          border: isMine ? 'none' : '1px solid var(--border)',
                          color: isMine ? '#000' : 'var(--text)',
                          fontFamily: 'var(--font-body)', fontSize: 14, lineHeight: 1.5,
                        }}>
                          {msg.content}
                        </div>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', marginTop: 3, textAlign: isMine ? 'right' : 'left' }}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {/* Typing indicator */}
                {isTyping && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 4, padding: '8px 14px', background: 'var(--surface3)', border: '1px solid var(--border)', borderRadius: '10px 10px 10px 2px' }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)', animation: `typingDot 1.2s ${i * 0.2}s infinite` }} />)}
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>{typingUser} is typing</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, flexShrink: 0, background: 'var(--surface2)' }}>
                <textarea
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder={`Message ${selectedContact.name}…`}
                  rows={1}
                  style={{
                    flex: 1, resize: 'none', fontSize: 13, padding: '9px 12px',
                    fontFamily: 'var(--font-body)', lineHeight: 1.5,
                    background: 'var(--surface3)', border: '1px solid var(--border)',
                    minHeight: 38, maxHeight: 100,
                  }}
                />
                <button onClick={sendMessage} disabled={!input.trim()} style={{
                  padding: '8px 18px', background: input.trim() ? 'var(--green)' : 'var(--surface3)',
                  color: input.trim() ? '#000' : 'var(--text-dim)', border: 'none', borderRadius: 4,
                  fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, cursor: input.trim() ? 'pointer' : 'default',
                  transition: 'all 0.2s', flexShrink: 0,
                }}>
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideUpChat { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes typingDot { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-4px)} }
      `}</style>
    </div>
  );
}
