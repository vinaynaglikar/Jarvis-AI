const axios = require('axios');
const AIProviderInterface = require('./AIProviderInterface');

class GeminiProvider extends AIProviderInterface {
  constructor() {
    super('gemini');
  }

  getApiKey() {
    return process.env.GEMINI_API_KEY || '';
  }

  async checkAvailability() {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return {
        available: false,
        provider: 'gemini',
        models: ['gemini-1.5-flash', 'gemini-1.5-pro'],
        message: 'Gemini API key is not configured in environment variables (GEMINI_API_KEY).'
      };
    }

    try {
      // Test lightweight API ping
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const res = await axios.post(url, {
        contents: [{ parts: [{ text: 'ping' }] }]
      }, { timeout: 8000 });

      if (res.data?.candidates) {
        return {
          available: true,
          provider: 'gemini',
          currentModel: 'gemini-1.5-flash',
          models: ['gemini-1.5-flash', 'gemini-1.5-pro'],
          message: 'Gemini cloud AI provider is online and ready.'
        };
      }
      return { available: false, provider: 'gemini', message: 'Gemini returned unexpected format.' };
    } catch (error) {
      return {
        available: false,
        provider: 'gemini',
        models: ['gemini-1.5-flash', 'gemini-1.5-pro'],
        message: `Gemini API error: ${error.response?.data?.error?.message || error.message}`
      };
    }
  }

  async generateResponse(messages, options = {}) {
    const apiKey = options.apiKey || this.getApiKey();
    if (!apiKey) {
      throw new Error('Gemini API key is required. Please add GEMINI_API_KEY in backend .env');
    }

    const modelName = options.model || 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    // Extract system prompt if present
    const systemMsg = messages.find(m => m.role === 'system');
    const conversationMsgs = messages.filter(m => m.role !== 'system');

    const contents = conversationMsgs.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const payload = { contents };
    if (systemMsg) {
      payload.systemInstruction = {
        parts: [{ text: systemMsg.content }]
      };
    }

    try {
      const response = await axios.post(url, payload, { timeout: 45000 });
      const candidate = response.data?.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('Gemini returned empty response.');
      }

      return {
        content: text,
        provider: 'gemini',
        model: modelName
      };
    } catch (error) {
      throw new Error(`Gemini Provider Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }
}

module.exports = GeminiProvider;
