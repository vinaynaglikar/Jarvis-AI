const express = require('express');
const router = express.Router();
const {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  deleteConversation,
  clearAllConversations
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/message', sendMessage);
router.delete('/conversations/:conversationId', deleteConversation);
router.delete('/conversations', clearAllConversations);

module.exports = router;
