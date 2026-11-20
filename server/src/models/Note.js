const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, default: 'General' },
    tags: [{ type: String }],
    isPinned: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', NoteSchema);
