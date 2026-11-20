const axios = require('axios');
const AIProviderInterface = require('./AIProviderInterface');

class OllamaProvider extends AIProviderInterface {
  constructor() {
    super('ollama');
  }

  getBaseUrl() {
    return process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
  }

  getModel() {
    return process.env.OLLAMA_MODEL || 'llama3';
  }

  async checkAvailability() {
    const baseUrl = this.getBaseUrl();
    try {
      const response = await axios.get(`${baseUrl}/api/tags`, { timeout: 3000 });
      const models = response.data?.models || [];
      return {
        available: true,
        provider: 'ollama',
        baseUrl,
        currentModel: this.getModel(),
        models: models.map(m => m.name),
        message: 'Ollama local server is running and accessible.'
      };
    } catch (error) {
      return {
        available: false,
        provider: 'ollama',
        baseUrl,
        currentModel: this.getModel(),
        models: [],
        message: `JARVIS cannot connect to the local AI model at ${baseUrl}. Please make sure Ollama is installed and running.`
      };
    }
  }

  async listAvailableModels() {
    const status = await this.checkAvailability();
    return status.models || [];
  }

  async generateResponse(messages, options = {}) {
    const baseUrl = options.baseUrl || this.getBaseUrl();
    const model = options.model || this.getModel();

    try {
      const formattedMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : msg.role === 'system' ? 'system' : 'user',
        content: msg.content
      }));

      const response = await axios.post(`${baseUrl}/api/chat`, {
        model,
        messages: formattedMessages,
        stream: false,
        options: {
          temperature: options.temperature || 0.7
        }
      }, { timeout: 60000 });

      const content = response.data?.message?.content;
      if (!content) {
        throw new Error('Ollama returned empty response content.');
      }

      return {
        content,
        provider: 'ollama',
        model
      };
    } catch (error) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new Error(`JARVIS cannot connect to Ollama at ${baseUrl}. Please ensure Ollama server is running.`);
      }
      throw new Error(`Ollama Error: ${error.response?.data?.error || error.message}`);
    }
  }
}

module.exports = OllamaProvider;
