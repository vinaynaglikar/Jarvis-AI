const { Conversations, Messages } = require('../models/dbAdapter');
const AIService = require('../services/ai/AIService');

const getConversations = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const conversations = await Conversations.find({ userId }, { updatedAt: -1 });
    res.json({ success: true, conversations });
  } catch (error) {
    next(error);
  }
};

const createConversation = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { title } = req.body;
    const conversation = await Conversations.create({
      userId,
      title: title || 'New Conversation',
      lastMessage: ''
    });
    res.status(201).json({ success: true, conversation });
  } catch (error) {
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { conversationId } = req.params;

    const messages = await Messages.find({ userId, conversationId }, { createdAt: 1 });
    res.json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { conversationId, content, isVoice, providerPreference, modelPreference } = req.body;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty.' });
    }

    let convId = conversationId;

    // Create new conversation if not provided
    if (!convId) {
      const titleSnippet = content.length > 30 ? `${content.substring(0, 30)}...` : content;
      const newConv = await Conversations.create({
        userId,
        title: titleSnippet,
        lastMessage: content
      });
      convId = newConv.id || newConv._id;
    }

    // Save user message
    const userMessage = await Messages.create({
      userId,
      conversationId: convId,
      role: 'user',
      content,
      isVoice: !!isVoice
    });

    // Load recent conversation history (up to last 10 messages) for context
    const historyMsgs = await Messages.find({ userId, conversationId: convId }, { createdAt: 1 });
    const formattedHistory = historyMsgs.slice(-10).map(m => ({
      role: m.role,
      content: m.content
    }));

    // Get user AI settings if specified
    const activeProvider = providerPreference || req.user.aiSettings?.provider || process.env.AI_PROVIDER || 'ollama';
    const activeModel = modelPreference || req.user.aiSettings?.ollamaModel || process.env.OLLAMA_MODEL || 'llama3';

    // Generate AI response
    const aiResponse = await AIService.generateResponse({
      userId,
      messages: formattedHistory,
      providerPreference: activeProvider,
      modelPreference: activeModel
    });

    // Save assistant message
    const assistantMessage = await Messages.create({
      userId,
      conversationId: convId,
      role: 'assistant',
      content: aiResponse.content,
      toolCalls: aiResponse.toolCalls || [],
      providerUsed: aiResponse.providerUsed || activeProvider,
      isVoice: !!isVoice
    });

    // Update conversation snippet and title if default
    const conversation = await Conversations.findById(convId);
    if (conversation) {
      let updatedTitle = conversation.title;
      if (conversation.title === 'New Conversation' || !conversation.title) {
        updatedTitle = content.length > 30 ? `${content.substring(0, 30)}...` : content;
      }
      await Conversations.findByIdAndUpdate(convId, {
        title: updatedTitle,
        lastMessage: aiResponse.content.substring(0, 60)
      });
    }

    res.json({
      success: true,
      conversationId: convId,
      userMessage,
      assistantMessage,
      providerUsed: aiResponse.providerUsed,
      modelUsed: aiResponse.modelUsed
    });
  } catch (error) {
    next(error);
  }
};

const deleteConversation = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { conversationId } = req.params;

    await Conversations.findByIdAndDelete(conversationId);
    await Messages.deleteMany({ userId, conversationId });

    res.json({ success: true, message: 'Conversation deleted.' });
  } catch (error) {
    next(error);
  }
};

const clearAllConversations = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    await Conversations.deleteMany({ userId });
    await Messages.deleteMany({ userId });
    res.json({ success: true, message: 'All conversations cleared.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  deleteConversation,
  clearAllConversations
};
