const { Reminders } = require('../models/dbAdapter');

const getReminders = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const reminders = await Reminders.find({ userId }, { createdAt: -1 });
    res.json({ success: true, reminders });
  } catch (error) {
    next(error);
  }
};

const createReminder = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { title, datetime, isRecurring, recurrencePattern } = req.body;

    if (!title || !datetime) {
      return res.status(400).json({ success: false, message: 'Title and datetime are required.' });
    }

    const reminder = await Reminders.create({
      userId,
      title,
      datetime,
      isRecurring: !!isRecurring,
      recurrencePattern: recurrencePattern || 'none'
    });

    res.status(201).json({ success: true, reminder });
  } catch (error) {
    next(error);
  }
};

const updateReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, datetime, isRecurring, recurrencePattern, completed, snoozedUntil } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (datetime !== undefined) updates.datetime = datetime;
    if (isRecurring !== undefined) updates.isRecurring = isRecurring;
    if (recurrencePattern !== undefined) updates.recurrencePattern = recurrencePattern;
    if (completed !== undefined) updates.completed = completed;
    if (snoozedUntil !== undefined) updates.snoozedUntil = snoozedUntil;

    const reminder = await Reminders.findByIdAndUpdate(id, updates, { new: true });
    res.json({ success: true, reminder });
  } catch (error) {
    next(error);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Reminders.findByIdAndDelete(id);
    res.json({ success: true, message: 'Reminder deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder
};
