const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    avatar: { type: String, default: '' },
    preferredLanguage: { type: String, default: 'en-US' },
    theme: { type: String, default: 'dark' },
    voiceSettings: {
      rate: { type: Number, default: 1 },
      pitch: { type: Number, default: 1 },
      voiceName: { type: String, default: '' },
      autoSpeak: { type: Boolean, default: false }
    },
    aiSettings: {
      provider: { type: String, default: 'ollama' },
      ollamaModel: { type: String, default: 'llama3' },
      temperature: { type: Number, default: 0.7 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
