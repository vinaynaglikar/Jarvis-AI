const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true },
    title: { type: String, required: true },
    datetime: { type: String, required: true },
    isRecurring: { type: Boolean, default: false },
    recurrencePattern: { type: String, default: 'none' }, // 'daily', 'weekly', 'none'
    completed: { type: Boolean, default: false },
    snoozedUntil: { type: String, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', ReminderSchema);
