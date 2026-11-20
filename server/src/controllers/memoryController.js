const { Memories } = require('../models/dbAdapter');

const getMemories = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const memories = await Memories.find({ userId }, { createdAt: -1 });
    res.json({ success: true, memories });
  } catch (error) {
    next(error);
  }
};

const addMemory = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { key, value, category } = req.body;

    if (!key || !value) {
      return res.status(400).json({ success: false, message: 'Please provide both key and value.' });
    }

    const memory = await Memories.create({
      userId,
      key,
      value,
      category: category || 'general',
      source: 'user_explicit'
    });

    res.status(201).json({ success: true, memory });
  } catch (error) {
    next(error);
  }
};

const updateMemory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { key, value, category } = req.body;

    const memory = await Memories.findByIdAndUpdate(id, { key, value, category }, { new: true });
    res.json({ success: true, memory });
  } catch (error) {
    next(error);
  }
};

const deleteMemory = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Memories.findByIdAndDelete(id);
    res.json({ success: true, message: 'Memory deleted.' });
  } catch (error) {
    next(error);
  }
};

const clearMemories = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    await Memories.deleteMany({ userId });
    res.json({ success: true, message: 'All memories cleared.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMemories,
  addMemory,
  updateMemory,
  deleteMemory,
  clearMemories
};
