const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('jarvis_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'An error occurred during communication with JARVIS.');
  }
  return data;
};

export const api = {
  // Auth
  async register(name, email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return handleResponse(res);
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
  },

  async getMe() {
    const res = await fetch(`${API_BASE_URL}/auth/me`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async updateProfile(updates) {
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  async changePassword(currentPassword, newPassword) {
    const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ currentPassword, newPassword })
    });
    return handleResponse(res);
  },

  // Chat
  async getConversations() {
    const res = await fetch(`${API_BASE_URL}/chat/conversations`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async createConversation(title) {
    const res = await fetch(`${API_BASE_URL}/chat/conversations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ title })
    });
    return handleResponse(res);
  },

  async getMessages(conversationId) {
    const res = await fetch(`${API_BASE_URL}/chat/conversations/${conversationId}/messages`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async sendMessage({ conversationId, content, isVoice, providerPreference, modelPreference }) {
    const res = await fetch(`${API_BASE_URL}/chat/message`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ conversationId, content, isVoice, providerPreference, modelPreference })
    });
    return handleResponse(res);
  },

  async deleteConversation(conversationId) {
    const res = await fetch(`${API_BASE_URL}/chat/conversations/${conversationId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  async clearAllConversations() {
    const res = await fetch(`${API_BASE_URL}/chat/conversations`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Memory
  async getMemories() {
    const res = await fetch(`${API_BASE_URL}/memories`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async addMemory(key, value, category) {
    const res = await fetch(`${API_BASE_URL}/memories`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ key, value, category })
    });
    return handleResponse(res);
  },

  async updateMemory(id, key, value, category) {
    const res = await fetch(`${API_BASE_URL}/memories/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ key, value, category })
    });
    return handleResponse(res);
  },

  async deleteMemory(id) {
    const res = await fetch(`${API_BASE_URL}/memories/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  async clearMemories() {
    const res = await fetch(`${API_BASE_URL}/memories`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Tasks
  async getTasks() {
    const res = await fetch(`${API_BASE_URL}/tasks`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async createTask(taskData) {
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(taskData)
    });
    return handleResponse(res);
  },

  async updateTask(id, updates) {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  async deleteTask(id) {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Notes
  async getNotes() {
    const res = await fetch(`${API_BASE_URL}/notes`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async createNote(noteData) {
    const res = await fetch(`${API_BASE_URL}/notes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(noteData)
    });
    return handleResponse(res);
  },

  async updateNote(id, updates) {
    const res = await fetch(`${API_BASE_URL}/notes/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  async deleteNote(id) {
    const res = await fetch(`${API_BASE_URL}/notes/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Reminders
  async getReminders() {
    const res = await fetch(`${API_BASE_URL}/reminders`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async createReminder(reminderData) {
    const res = await fetch(`${API_BASE_URL}/reminders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reminderData)
    });
    return handleResponse(res);
  },

  async updateReminder(id, updates) {
    const res = await fetch(`${API_BASE_URL}/reminders/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  async deleteReminder(id) {
    const res = await fetch(`${API_BASE_URL}/reminders/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // AI Providers
  async getAIProviders() {
    const res = await fetch(`${API_BASE_URL}/ai/providers`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async getAIStatus() {
    const res = await fetch(`${API_BASE_URL}/ai/status`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async updateAISettings(settings) {
    const res = await fetch(`${API_BASE_URL}/ai/settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settings)
    });
    return handleResponse(res);
  }
};
