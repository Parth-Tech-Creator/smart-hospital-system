import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!token || !user) {
      if (socket) { socket.disconnect(); setSocket(null); }
      return;
    }

    const s = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
    });

    s.on('connect', () => console.log('Socket connected'));
    s.on('online_users', (users) => setOnlineUsers(users));
    s.on('new_message_notification', (data) => {
      setNotifications(prev => [data, ...prev.slice(0, 9)]);
    });
    s.on('disconnect', () => console.log('Socket disconnected'));

    setSocket(s);
    return () => { s.disconnect(); };
  }, [token, user]);

  const clearNotifications = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, notifications, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
