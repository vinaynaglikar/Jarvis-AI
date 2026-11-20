const axios = require('axios');
const AIProviderInterface = require('./AIProviderInterface');

class HuggingFaceProvider extends AIProviderInterface {
  constructor() {
    super('huggingface');
  }

  getApiKey() {
    return process.env.HUGGINGFACE_API_KEY || '';
  }

  async checkAvailability() {
    const apiKey = this.getApiKey();
    return {
      available: !!apiKey,
      provider: 'huggingface',
      currentModel: 'mistralai/Mistral-7B-Instruct-v0.3',
      models: ['mistralai/Mistral-7B-Instruct-v0.3', 'meta-llama/Meta-Llama-3-8B-Instruct'],
      message: apiKey ? 'HuggingFace provider is configured.' : 'HuggingFace API key is not configured in HUGGINGFACE_API_KEY.'
    };
  }

  async generateResponse(messages, options = {}) {
    const apiKey = options.apiKey || this.getApiKey();
    const model = options.model || 'mistralai/Mistral-7B-Instruct-v0.3';
    
    // Convert conversation to standard formatted prompt string
    const systemMsg = messages.find(m => m.role === 'system');
    let prompt = systemMsg ? `[SYSTEM]: ${systemMsg.content}\n\n` : '';
    
    for (const msg of messages) {
      if (msg.role === 'user') {
        prompt += `User: ${msg.content}\n`;
      } else if (msg.role === 'assistant') {
        prompt += `JARVIS: ${msg.content}\n`;
      }
    }
    prompt += `JARVIS:`;

    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    try {
      const response = await axios.post(
        `https://api-inference.huggingface.co/models/${model}`,
        { inputs: prompt, parameters: { max_new_tokens: 512, return_full_text: false } },
        { headers, timeout: 45000 }
      );

      let text = '';
      if (Array.isArray(response.data) && response.data[0]?.generated_text) {
        text = response.data[0].generated_text;
      } else if (response.data?.generated_text) {
        text = response.data.generated_text;
      }

      if (!text) {
        throw new Error('HuggingFace returned empty response.');
      }

      return {
        content: text.trim(),
        provider: 'huggingface',
        model
      };
    } catch (error) {
      throw new Error(`HuggingFace Provider Error: ${error.response?.data?.error || error.message}`);
    }
  }
}

module.exports = HuggingFaceProvider;
