const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const appointmentRoutes = require('./routes/appointmentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const Message = require('./models/Message');
const User = require('./models/User');

const app = express();
const httpServer = http.createServer(app);
const JWT_SECRET = process.env.JWT_SECRET || 'smarthospital_secret_2024';

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

const onlineUsers = new Map();

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('No token'));
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new Error('User not found'));
    socket.user = user;
    next();
  } catch {
    next(new Error('Auth failed'));
  }
});

io.on('connection', (socket) => {
  const user = socket.user;
  console.log(`Connected: ${user.name} (${user.role})`);
  onlineUsers.set(user._id.toString(), socket.id);
  io.emit('online_users', Array.from(onlineUsers.keys()));

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('send_message', async (data) => {
    try {
      const { roomId, content, receiverId, receiverRole } = data;
      if (!content?.trim()) return;

      const message = await Message.create({
        roomId,
        senderId: user._id,
        senderName: user.name,
        senderRole: user.role,
        receiverId: receiverId || null,
        receiverRole: receiverRole || null,
        content: content.trim(),
      });

      const msgData = {
        _id: message._id,
        roomId,
        senderId: user._id.toString(),
        senderName: user.name,
        senderRole: user.role,
        receiverId,
        receiverRole,
        content: content.trim(),
        createdAt: message.createdAt,
        isRead: false,
      };

      io.to(roomId).emit('receive_message', msgData);

      if (receiverId) {
        const receiverSocketId = onlineUsers.get(receiverId.toString());
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('new_message_notification', {
            roomId, senderName: user.name, senderRole: user.role, content: content.trim(),
          });
        }
      }

      if (receiverRole === 'receptionist') {
        onlineUsers.forEach((socketId) => {
          io.to(socketId).emit('new_message_notification', {
            roomId, senderName: user.name, senderRole: user.role, content: content.trim(),
          });
        });
      }
    } catch (err) {
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  socket.on('typing', ({ roomId, isTyping }) => {
    socket.to(roomId).emit('user_typing', { userId: user._id, userName: user.name, isTyping });
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(user._id.toString());
    io.emit('online_users', Array.from(onlineUsers.keys()));
    console.log(`Disconnected: ${user.name}`);
  });
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/chat', chatRoutes);
app.get('/', (req, res) => res.json({ message: 'Smart Hospital API running' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    const PORT = process.env.PORT || 5000;
    httpServer.listen(PORT, () => console.log(`Server + Socket.io on http://localhost:${PORT}`));
  })
  .catch((err) => { console.error('MongoDB error:', err.message); process.exit(1); });
