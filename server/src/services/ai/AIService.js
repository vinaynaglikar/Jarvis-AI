const OllamaProvider = require('./OllamaProvider');
const GeminiProvider = require('./GeminiProvider');
const GroqProvider = require('./GroqProvider');
const HuggingFaceProvider = require('./HuggingFaceProvider');
const ToolRegistry = require('../tools/ToolRegistry');
const { Users, Memories, Tasks, Notes, Reminders } = require('../../models/dbAdapter');

class AIService {
  constructor() {
    this.providers = {
      ollama: new OllamaProvider(),
      gemini: new GeminiProvider(),
      groq: new GroqProvider(),
      huggingface: new HuggingFaceProvider()
    };
  }

  getProvider(providerName) {
    const name = (providerName || process.env.AI_PROVIDER || 'ollama').toLowerCase();
    return this.providers[name] || this.providers.ollama;
  }

  async getAllProvidersStatus() {
    const statuses = {};
    for (const [name, provider] of Object.entries(this.providers)) {
      try {
        statuses[name] = await provider.checkAvailability();
      } catch (err) {
        statuses[name] = { available: false, provider: name, message: err.message };
      }
    }
    return statuses;
  }

  async getUserDisplayName(userId) {
    if (!userId || userId === 'guest_user_default' || !/^[0-9a-fA-F]{24}$/.test(String(userId))) return 'Commander';
    try {
      const user = await Users.findById(userId);
      if (user && user.name) {
        // Clean guest annotation if present
        const cleanName = user.name.replace(/\(Guest\)/gi, '').trim();
        return cleanName || 'Commander';
      }
    } catch (e) {
      console.warn('Could not fetch user display name:', e.message);
    }
    return 'Commander';
  }

  parseToolCall(content) {
    if (!content) return null;
    const match = content.match(/TOOL_CALL:\s*([\s\S]*)/i);
    if (!match) return null;

    const afterPrefix = match[1].trim();
    // Check if wrapped in markdown code fence: ```json ... ``` or ``` ... ```
    const fenceMatch = afterPrefix.match(/^```(?:json)?\s*([\s\S]*?)\s*```/i);
    let jsonString = '';
    let rawBlock = '';

    if (fenceMatch) {
      jsonString = fenceMatch[1].trim();
      const prefixLength = match[0].indexOf(fenceMatch[0]);
      rawBlock = match[0].slice(0, prefixLength + fenceMatch[0].length);
    } else {
      // Balance curly braces to capture nested objects safely
      const startIdx = afterPrefix.indexOf('{');
      if (startIdx === -1) return null;

      let depth = 0;
      let inString = false;
      let escape = false;
      let endIdx = -1;

      for (let i = startIdx; i < afterPrefix.length; i++) {
        const char = afterPrefix[i];
        if (escape) {
          escape = false;
          continue;
        }
        if (char === '\\') {
          escape = true;
          continue;
        }
        if (char === '"') {
          inString = !inString;
          continue;
        }
        if (!inString) {
          if (char === '{') depth++;
          else if (char === '}') {
            depth--;
            if (depth === 0) {
              endIdx = i;
              break;
            }
          }
        }
      }

      if (endIdx === -1) return null;
      jsonString = afterPrefix.slice(startIdx, endIdx + 1);
      const prefixLength = match[0].indexOf(afterPrefix);
      rawBlock = match[0].slice(0, prefixLength + endIdx + 1);
    }

    try {
      const toolData = JSON.parse(jsonString);
      if (toolData && toolData.tool) {
        return {
          toolData,
          rawBlock
        };
      }
    } catch (err) {
      // ignore parse failure
    }
    return null;
  }

  async checkDeterministicIntent(userQuery, userId) {
    const q = (userQuery || '').trim().toLowerCase();
    const userName = await this.getUserDisplayName(userId);

    // Application Launch Intent
    const appMatch = q.match(/(?:can you |please |)open (chrome|google chrome|edge|microsoft edge|notepad|calculator|calc|paint|explorer|file explorer|cmd|terminal)/i);
    if (appMatch) {
      const appName = appMatch[1].toLowerCase();
      const friendlyAppName = appName === 'calc' ? 'Calculator' : appName.charAt(0).toUpperCase() + appName.slice(1);
      
      const res = await ToolRegistry.executeTool('openApplication', { appName }, userId);
      return {
        content: `Hey there, ${userName}! Opening ${friendlyAppName} for you now.`,
        providerUsed: 'system_automation',
        modelUsed: 'intent_engine',
        toolCalls: [{ tool: 'openApplication', args: { appName }, result: res }]
      };
    }

    // Website Launch Intent
    const webMatch = q.match(/(?:can you |please |)open (https?:\/\/\S+|www\.\S+|\S+\.(?:com|org|net|io|gov|edu))/i);
    if (webMatch) {
      const url = webMatch[1];
      const res = await ToolRegistry.executeTool('openWebsite', { url }, userId);
      return {
        content: `Hey there, ${userName}! Opening ${url} in your browser now.`,
        providerUsed: 'system_automation',
        modelUsed: 'intent_engine',
        toolCalls: [{ tool: 'openWebsite', args: { url }, result: res }]
      };
    }

    // Current Time Intent
    if (/(?:what is the time|current time|what time is it)/i.test(q)) {
      const res = await ToolRegistry.executeTool('getCurrentTime', {}, userId);
      return {
        content: `Hey there, ${userName}! The current time is **${res.currentTime}** (${res.timezone}).`,
        providerUsed: 'system_automation',
        modelUsed: 'intent_engine',
        toolCalls: [{ tool: 'getCurrentTime', args: {}, result: res }]
      };
    }

    // Quick Task Intent
    const taskMatch = q.match(/(?:create task|add task|new task) (.+)/i);
    if (taskMatch) {
      const title = taskMatch[1].trim();
      const res = await ToolRegistry.executeTool('createTask', { title }, userId);
      return {
        content: `Hey there, ${userName}! Created task "${title}" for you.`,
        providerUsed: 'system_automation',
        modelUsed: 'intent_engine',
        toolCalls: [{ tool: 'createTask', args: { title }, result: res }]
      };
    }

    // Quick Note Intent
    const noteMatch = q.match(/(?:create note|add note|new note) (.+)/i);
    if (noteMatch) {
      const title = noteMatch[1].trim();
      const res = await ToolRegistry.executeTool('createNote', { title, content: title }, userId);
      return {
        content: `Hey there, ${userName}! Saved note "${title}" for you.`,
        providerUsed: 'system_automation',
        modelUsed: 'intent_engine',
        toolCalls: [{ tool: 'createNote', args: { title }, result: res }]
      };
    }

    return null;
  }

  async buildContext(userId, userQuery) {
    const now = new Date().toLocaleString();
    const userName = await this.getUserDisplayName(userId);
    let memoryText = '';
    let tasksText = '';
    let notesText = '';

    if (userId) {
      try {
        const memories = await Memories.find({ userId });
        if (memories && memories.length > 0) {
          memoryText = memories.map(m => `- ${m.key}: ${m.value}`).join('\n');
        }

        const tasks = await Tasks.find({ userId, completed: false }, { createdAt: -1 });
        if (tasks && tasks.length > 0) {
          tasksText = tasks.slice(0, 5).map(t => `- [${t.priority.toUpperCase()}] ${t.title} ${t.dueDate ? `(Due: ${t.dueDate})` : ''}`).join('\n');
        }

        if (userQuery && /note|notes|document|write/i.test(userQuery)) {
          const notes = await Notes.find({ userId });
          if (notes && notes.length > 0) {
            notesText = notes.slice(0, 3).map(n => `- Note: "${n.title}": ${n.content.slice(0, 150)}`).join('\n');
          }
        }
      } catch (err) {
        console.warn('Error fetching user context:', err.message);
      }
    }

    const availableToolsJson = JSON.stringify(ToolRegistry.getAvailableTools(), null, 2);

    const systemPrompt = `You are JARVIS, a highly intelligent, elegant, personal AI assistant.
Address the user naturally as "${userName}".
Current Date & Time: ${now}

Your capabilities:
- You help with productivity, answering questions, managing tasks, notes, reminders, system automation, and long-term memory.
- You speak with a natural, crisp, polite, friendly, and helpful tone.
- Keep responses concise and direct unless detailed explanation is requested.
- NEVER fabricate that you performed an action unless you actually trigger a tool call.

USER CONTEXT & LONG-TERM MEMORIES:
${memoryText || 'No stored memories yet.'}

PENDING USER TASKS:
${tasksText || 'No pending tasks.'}

${notesText ? `RELEVANT NOTES:\n${notesText}\n` : ''}

AVAILABLE SYSTEM TOOLS:
You can invoke actions using tool calls.
- If the user asks to open an application (such as "open Chrome", "open Notepad", "open Calculator", "open Edge"), use tool "openApplication" with args {"appName": "chrome"}.
- If the user asks to open a website, use tool "openWebsite" with args {"url": "https://..."}.
- If the user asks to create a task, note, reminder, search notes, check weather, search web, or store memory, output a tool call line at the VERY END of your message using this exact format:
TOOL_CALL: {"tool": "<toolName>", "args": { ... }}

Tool Definitions:
${availableToolsJson}

If no tool is required, reply directly in markdown format.`;

    return systemPrompt;
  }

  async generateResponse({ userId, messages, providerPreference, modelPreference, options = {} }) {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content || '';

    // First check fast deterministic intent (e.g. "open notepad", "open chrome", "what time is it")
    const intentResult = await this.checkDeterministicIntent(lastUserMessage, userId);
    if (intentResult) {
      return intentResult;
    }

    const requestedProviderName = providerPreference || process.env.AI_PROVIDER || 'ollama';

    // Build context for LLM
    const systemPrompt = await this.buildContext(userId, lastUserMessage);

    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    // Priority chain: requested -> ollama -> gemini -> groq -> huggingface
    const providerChain = [
      requestedProviderName,
      'ollama',
      'gemini',
      'groq',
      'huggingface'
    ].filter((v, i, self) => self.indexOf(v) === i);

    let lastError = null;
    let result = null;

    for (const pName of providerChain) {
      const provider = this.getProvider(pName);
      try {
        console.log(`[AIService] Attempting AI generation using provider '${pName}'...`);
        result = await provider.generateResponse(fullMessages, {
          model: modelPreference,
          temperature: options.temperature || 0.7
        });
        if (result && result.content) {
          result.providerUsed = pName;
          break;
        }
      } catch (err) {
        console.warn(`[AIService] Provider '${pName}' failed: ${err.message}`);
        lastError = err;
      }
    }

    if (!result || !result.content) {
      const userName = await this.getUserDisplayName(userId);
      const fallbackMsg = `Hey there, ${userName}! I am ready, but JARVIS could not connect to an active LLM AI engine right now.\n\n` +
        `• **Ollama Local AI**: Ensure Ollama is running at \`http://127.0.0.1:11434\` (run \`ollama serve\` and \`ollama pull llama3\`).\n` +
        `• **Free Cloud AI**: Configure \`GEMINI_API_KEY\` or \`GROQ_API_KEY\` in your \`server/.env\` file.\n\n` +
        `*Note*: System commands like **"open notepad"**, **"open chrome"**, **"create task ..."**, and **"current time"** remain 100% operational!`;
      
      return {
        content: fallbackMsg,
        providerUsed: 'none',
        toolCalls: []
      };
    }

    // Robustly detect and extract TOOL_CALL (including code blocks and varied formatting)
    let finalContent = result.content;
    const executedTools = [];
    const parsedCall = this.parseToolCall(finalContent);

    if (parsedCall && parsedCall.toolData) {
      try {
        const { toolData, rawBlock } = parsedCall;
        const toolResult = await ToolRegistry.executeTool(toolData.tool, toolData.args || {}, userId);
        executedTools.push({
          tool: toolData.tool,
          args: toolData.args || {},
          result: toolResult
        });

        // Clean matched tool call tag and any surrounding markdown fences
        finalContent = finalContent.replace(rawBlock, '').trim();
      } catch (err) {
        console.error('Error executing tool call:', err.message);
      }
    }

    return {
      content: finalContent,
      providerUsed: result.providerUsed,
      modelUsed: result.model,
      toolCalls: executedTools
    };
  }
}

module.exports = new AIService();
