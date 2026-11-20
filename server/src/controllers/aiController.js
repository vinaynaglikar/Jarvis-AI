const AIService = require('../services/ai/AIService');
const { Users } = require('../models/dbAdapter');

const getProviders = async (req, res, next) => {
  try {
    const statuses = await AIService.getAllProvidersStatus();
    res.json({
      success: true,
      currentProvider: req.user?.aiSettings?.provider || process.env.AI_PROVIDER || 'ollama',
      providers: statuses
    });
  } catch (error) {
    next(error);
  }
};

const getStatus = async (req, res, next) => {
  try {
    const activeProviderName = req.user?.aiSettings?.provider || process.env.AI_PROVIDER || 'ollama';
    const provider = AIService.getProvider(activeProviderName);
    const status = await provider.checkAvailability();
    res.json({
      success: true,
      activeProvider: activeProviderName,
      status
    });
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const { provider, ollamaModel, temperature } = req.body;

    const currentSettings = req.user.aiSettings || {};
    const updatedSettings = {
      provider: provider || currentSettings.provider || 'ollama',
      ollamaModel: ollamaModel || currentSettings.ollamaModel || 'llama3',
      temperature: temperature !== undefined ? temperature : currentSettings.temperature || 0.7
    };

    const user = await Users.findByIdAndUpdate(userId, { aiSettings: updatedSettings }, { new: true });
    
    res.json({
      success: true,
      message: 'AI Provider settings updated successfully.',
      aiSettings: user.aiSettings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProviders,
  getStatus,
  updateSettings
};
