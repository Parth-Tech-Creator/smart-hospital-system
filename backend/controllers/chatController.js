const Message = require('../models/Message');
const User = require('../models/User');

// ─── Get chat history for a room ─────────────────────────────────────────────
exports.getRoomMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(100);

    // Mark messages as read
    await Message.updateMany(
      { roomId, receiverId: req.user._id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get all conversations for current user ───────────────────────────────────
exports.getMyConversations = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const userRole = req.user.role;

    // Find all rooms this user is part of
    let roomPattern;
    if (userRole === 'receptionist') {
      roomPattern = /receptionist/;
    } else {
      roomPattern = new RegExp(userId);
    }

    const messages = await Message.find({ roomId: roomPattern })
      .sort({ createdAt: -1 });

    // Group by roomId, get last message per room
    const roomMap = {};
    for (const msg of messages) {
      if (!roomMap[msg.roomId]) {
        roomMap[msg.roomId] = msg;
      }
    }

    // Count unread per room
    const unreadCounts = await Message.aggregate([
      { $match: { receiverId: req.user._id, isRead: false } },
      { $group: { _id: '$roomId', count: { $sum: 1 } } },
    ]);
    const unreadMap = {};
    unreadCounts.forEach(u => { unreadMap[u._id] = u.count; });

    const conversations = Object.values(roomMap).map(msg => ({
      roomId: msg.roomId,
      lastMessage: msg.content,
      lastMessageTime: msg.createdAt,
      lastSenderName: msg.senderName,
      lastSenderRole: msg.senderRole,
      unreadCount: unreadMap[msg.roomId] || 0,
      otherPersonName: msg.senderId.toString() === userId ? msg.receiverRole : msg.senderName,
      otherPersonRole: msg.senderId.toString() === userId ? msg.receiverRole : msg.senderRole,
    }));

    res.status(200).json({ success: true, data: conversations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get available doctors for patient to message ────────────────────────────
exports.getAvailableContacts = async (req, res) => {
  try {
    const { role } = req.user;
    let contacts = [];

    if (role === 'patient') {
      // Patient can chat with: doctors + receptionists
      const doctors = await User.find({ role: 'doctor' }).select('name department specialization role');
      const receptionists = await User.find({ role: 'receptionist' }).select('name role');
      contacts = [...doctors, ...receptionists];
    } else if (role === 'doctor') {
      // Doctor can chat with: their patients + receptionists
      const Appointment = require('./appointmentController');
      const patients = await User.find({ role: 'patient' }).select('name age gender role');
      const receptionists = await User.find({ role: 'receptionist' }).select('name role');
      contacts = [...patients, ...receptionists];
    } else if (role === 'receptionist') {
      // Receptionist can chat with everyone
      const patients = await User.find({ role: 'patient' }).select('name age gender role');
      const doctors = await User.find({ role: 'doctor' }).select('name department specialization role');
      contacts = [...patients, ...doctors];
    }

    res.status(200).json({ success: true, data: contacts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
