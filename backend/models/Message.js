const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    // The conversation room: "patientId_doctorId" or "patientId_receptionist"
    roomId: { type: String, required: true, index: true },

    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, enum: ['patient', 'doctor', 'receptionist'], required: true },

    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    receiverRole: { type: String, enum: ['patient', 'doctor', 'receptionist'] },

    content: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
