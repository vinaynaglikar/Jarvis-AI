const axios = require('axios');
const AIProviderInterface = require('./AIProviderInterface');

class GroqProvider extends AIProviderInterface {
  constructor() {
    super('groq');
  }

  getApiKey() {
    return process.env.GROQ_API_KEY || '';
  }

  async checkAvailability() {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return {
        available: false,
        provider: 'groq',
        models: ['llama-3.3-70b-versatile', 'llama3-8b-8192', 'mixtral-8x7b-32768'],
        message: 'Groq API key is not configured in environment variables (GROQ_API_KEY).'
      };
    }

    try {
      const response = await axios.get('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: 5000
      });
      const models = response.data?.data?.map(m => m.id) || [];
      return {
        available: true,
        provider: 'groq',
        currentModel: 'llama-3.3-70b-versatile',
        models: models.length > 0 ? models : ['llama-3.3-70b-versatile', 'llama3-8b-8192'],
        message: 'Groq cloud AI provider is online and ready.'
      };
    } catch (error) {
      return {
        available: false,
        provider: 'groq',
        models: ['llama-3.3-70b-versatile', 'llama3-8b-8192'],
        message: `Groq connection failed: ${error.response?.data?.error?.message || error.message}`
      };
    }
  }

  async generateResponse(messages, options = {}) {
    const apiKey = options.apiKey || this.getApiKey();
    if (!apiKey) {
      throw new Error('Groq API key is required. Please set GROQ_API_KEY in backend .env');
    }

    const model = options.model || 'llama-3.3-70b-versatile';

    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model,
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          temperature: options.temperature || 0.7
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 45000
        }
      );

      const content = response.data?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('Groq returned empty content.');
      }

      return {
        content,
        provider: 'groq',
        model
      };
    } catch (error) {
      throw new Error(`Groq Provider Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }
}

module.exports = GroqProvider;
