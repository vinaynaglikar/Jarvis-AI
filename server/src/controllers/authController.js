const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Users } = require('../models/dbAdapter');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'jarvis_secret_key_change_in_production_33ae0f84', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const existingUser = await Users.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await Users.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    const token = generateToken(user.id || user._id);

    const userObj = user.toObject ? user.toObject() : user;
    delete userObj.password;

    res.status(201).json({
      success: true,
      token,
      user: userObj
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await Users.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = generateToken(user.id || user._id);

    const userObj = user.toObject ? user.toObject() : user;
    delete userObj.password;

    res.json({
      success: true,
      token,
      user: userObj
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const userObj = req.user.toObject ? req.user.toObject() : req.user;
    delete userObj.password;
    res.json({ success: true, user: userObj });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, preferredLanguage, theme, voiceSettings, aiSettings } = req.body;
    const userId = req.user.id || req.user._id;

    const updates = {};
    if (name) updates.name = name;
    if (preferredLanguage) updates.preferredLanguage = preferredLanguage;
    if (theme) updates.theme = theme;
    if (voiceSettings) updates.voiceSettings = { ...req.user.voiceSettings, ...voiceSettings };
    if (aiSettings) updates.aiSettings = { ...req.user.aiSettings, ...aiSettings };

    const updatedUser = await Users.findByIdAndUpdate(userId, updates, { new: true });
    const userObj = updatedUser.toObject ? updatedUser.toObject() : updatedUser;
    delete userObj.password;

    res.json({ success: true, user: userObj });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id || req.user._id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, req.user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await Users.findByIdAndUpdate(userId, { password: hashedPassword });

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
};
