# JARVIS — Personal AI Assistant

A modern, full-stack personal AI assistant built with a **Zero-Cost-First Architecture**. JARVIS helps you communicate via text and voice, manage agenda tasks, organize markdown notes, set recurring reminders, retain long-term memories, and perform web information retrieval.

---

## 🌟 Highlights & Key Features

* **Zero-Cost First Approach**: Designed to run primarily on local open-source LLMs (via **Ollama**) without mandatory paid API keys.
* **AI Provider Abstraction Layer**: Seamlessly switch between **Ollama**, **Google Gemini**, **Groq Cloud**, and **Hugging Face Inference API**. Supports automatic graceful fallbacks if a provider is offline.
* **Voice Assistant (Web Speech API)**: Full speech-to-text input, text-to-speech auto-response, speech rate & pitch controls, and local **"Hey JARVIS"** wake-word detection.
* **Controlled Tool Execution System**: AI can execute structured productivity tools (`createTask`, `createNote`, `searchNotes`, `createReminder`, `storeMemory`, `webSearch`, `getWeather`, `getCurrentTime`) with parameter validation.
* **Long-Term Memory Engine**: Retains user preferences, background facts, and work details, dynamically injecting them into AI conversation context.
* **Agenda & Task Management**: Priority-based task board (High, Medium, Low) with due dates, filterable categories, and completion tracking.
* **Markdown Notes Module**: Personal documentation system supporting tags, pinned notes, and live GFM rendering.
* **Scheduled Reminders**: One-time & recurring reminder alerts with browser notification support.
* **Futuristic HUD UI/UX**: Dark glassmorphic design system inspired by futuristic arc reactors, featuring pulsing visualizers and responsive desktop/tablet/mobile layouts.
* **Zero-Config Database Engine**: Uses **MongoDB** (Mongoose), with a built-in embedded JSON storage fallback so the application runs immediately without requiring database pre-installation.

---

## 📐 Architecture Overview

```text
                                  JARVIS HUD Dashboard
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    │                                             │
             React Frontend                               Voice Assistant
       (Vite + Custom HUD CSS)                       (Web Speech STT / TTS)
                    │                                             │
                    └──────────────────────┬──────────────────────┘
                                           │
                                 Node.js / Express API
                                           │
                     ┌─────────────────────┴─────────────────────┐
                     │                                           │
            Database Layer                              AI Provider Service
      (MongoDB + JSON Fallback)                                  │
                     │                 ┌───────────────┬─────────┴───────┬───────────────┐
            User / Messages /          │               │                 │               │
             Tasks / Notes /        Ollama          Gemini             Groq         Hugging Face
            Reminders / Memory     (Local LLM)   (Free Cloud)      (Free LPU)       (Free Inference)
```

---

## 🚀 Quick Start Guide

### Prerequisites
* **Node.js** (v18 or higher)
* **npm** (v9 or higher)
* *(Optional)* **Ollama** (for local zero-cost AI)

---

### Installation Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/<your-username>/jarvis-ai-assistant.git
   cd jarvis-ai-assistant
   ```

2. **Install Root, Server, and Client Dependencies**:
   ```bash
   # Install server packages
   cd server
   npm install

   # Install client packages
   cd ../client
   npm install

   cd ..
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` inside the `server/` directory:
   ```bash
   cp server/.env.example server/.env
   ```

   **Default `.env` configuration**:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/jarvis_db
   JWT_SECRET=jarvis_secret_key_change_in_production
   AI_PROVIDER=ollama
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3
   ```

4. **Start JARVIS Servers**:
   ```bash
   # Start backend server
   cd server
   npm run dev

   # In a second terminal, start client application
   cd client
   npm run dev
   ```

5. **Run Automated Tests**:
   ```bash
   cd server
   npm test
   ```

6. **Access Application**:
   Open your browser to `http://localhost:5173`.

---

## 🤖 Setting Up Local AI (Ollama)

To use JARVIS 100% free and offline:

1. Download & install **Ollama** from [ollama.com](https://ollama.com).
2. Download your preferred model (e.g., Llama 3, Mistral, or Phi-3):
   ```bash
   ollama pull llama3
   ```
3. Ensure Ollama is running (`http://127.0.0.1:11434`). JARVIS will auto-detect installed models!

---

## 🔒 Security & Privacy

* **Password Hashing**: Uses BCrypt with salt rounds for secure authentication.
* **Token Authentication**: JWT token-based state validation.
* **Tool Allowlisting**: AI model tool invocations are parsed and executed within strict backend validation boundaries.
* **Data Isolation**: All memories, tasks, and notes are scoped to individual authenticated users.

---

## 🛠️ Project Structure

```text
jarvis-ai-assistant/
├── server/
│   ├── src/
│   │   ├── config/          # Database connection & embedded fallback
│   │   ├── controllers/     # Auth, Chat, Memory, Tasks, Notes, Reminders, AI Controllers
│   │   ├── middleware/      # JWT protection & Error Handler
│   │   ├── models/          # Mongoose Schemas & Repository Adapter
│   │   ├── routes/          # Express API Endpoints
│   │   ├── services/
│   │   │   ├── ai/          # Ollama, Gemini, Groq, HuggingFace providers & AIService
│   │   │   └── tools/       # ToolRegistry execution system
│   │   └── utils/           # Embedded local JSON Database Store
│   ├── .env.example
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/      # Navbar, Sidebar, MobileNav, AuthModal
│   │   ├── context/         # AuthContext & AIContext (Web Speech integration)
│   │   ├── pages/           # Dashboard, Chat, Voice, Tasks, Notes, Reminders, Memory, Providers, Settings
│   │   ├── services/        # Frontend API client
│   │   └── styles/          # Custom HUD CSS design system
│   ├── index.html
│   └── vite.config.js
└── README.md
```
