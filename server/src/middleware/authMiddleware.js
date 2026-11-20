const jwt = require('jsonwebtoken');
const { Users } = require('../models/dbAdapter');

const GUEST_USER = {
  _id: 'guest_user_default',
  id: 'guest_user_default',
  name: 'Commander (Guest)',
  email: 'guest@jarvis.local',
  preferredLanguage: 'en-US',
  theme: 'dark',
  voiceSettings: { rate: 1, pitch: 1, voiceName: '', autoSpeak: false },
  aiSettings: { provider: 'ollama', ollamaModel: 'llama3', temperature: 0.7 }
};

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token || token === 'null' || token === 'undefined') {
    // Guest mode access
    req.user = GUEST_USER;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'jarvis_secret_key_change_in_production_33ae0f84');
    const user = await Users.findById(decoded.id);

    if (!user) {
      req.user = GUEST_USER;
      return next();
    }

    req.user = user;
    next();
  } catch (error) {
    // Fallback to guest user on expired/invalid token
    req.user = GUEST_USER;
    next();
  }
};

module.exports = { protect, GUEST_USER };
