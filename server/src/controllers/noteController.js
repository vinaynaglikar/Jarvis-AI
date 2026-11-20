const { Notes } = require('../models/dbAdapter');

const getNotes = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const notes = await Notes.find({ userId }, { createdAt: -1 });
    res.json({ success: true, notes });
  } catch (error) {
    next(error);
  }
};

const createNote = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { title, content, category, tags, isPinned } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const note = await Notes.create({
      userId,
      title,
      content,
      category: category || 'General',
      tags: Array.isArray(tags) ? tags : [],
      isPinned: !!isPinned
    });

    res.status(201).json({ success: true, note });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, category, tags, isPinned } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (category !== undefined) updates.category = category;
    if (tags !== undefined) updates.tags = tags;
    if (isPinned !== undefined) updates.isPinned = isPinned;

    const note = await Notes.findByIdAndUpdate(id, updates, { new: true });
    res.json({ success: true, note });
  } catch (error) {
    next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Notes.findByIdAndDelete(id);
    res.json({ success: true, message: 'Note deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotes,
  createNote,
  updateNote,
  deleteNote
};
