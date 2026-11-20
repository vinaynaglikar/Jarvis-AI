const mongoose = require('mongoose');

const MemorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true },
    category: { type: String, enum: ['preference', 'fact', 'work', 'personal', 'general'], default: 'general' },
    key: { type: String, required: true },
    value: { type: String, required: true },
    source: { type: String, default: 'user_explicit' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Memory', MemorySchema);
