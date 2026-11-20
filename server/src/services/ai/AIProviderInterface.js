class AIProviderInterface {
  constructor(name) {
    this.name = name;
  }

  getProviderName() {
    return this.name;
  }

  async checkAvailability() {
    throw new Error('checkAvailability() must be implemented by provider');
  }

  async generateResponse(messages, options = {}) {
    throw new Error('generateResponse() must be implemented by provider');
  }

  async listAvailableModels() {
    return [];
  }
}

module.exports = AIProviderInterface;
