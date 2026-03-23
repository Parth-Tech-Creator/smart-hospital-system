const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getRoomMessages, getMyConversations, getAvailableContacts } = require('../controllers/chatController');

router.use(protect);

// GET /api/chat/conversations      → all conversations for current user
router.get('/conversations', getMyConversations);

// GET /api/chat/contacts           → available people to chat with
router.get('/contacts', getAvailableContacts);

// GET /api/chat/room/:roomId       → messages in a room
router.get('/room/:roomId', getRoomMessages);

module.exports = router;
