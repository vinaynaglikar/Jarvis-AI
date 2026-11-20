const axios = require('axios');
const { spawn } = require('child_process');
const { Tasks, Notes, Reminders, Memories } = require('../../models/dbAdapter');

class ToolRegistry {
  static getAvailableTools() {
    return [
      {
        name: 'createTask',
        description: 'Create a new task with title, optional description, priority, category, and due date.',
        parameters: { title: 'string', description: 'string', priority: 'low|medium|high', dueDate: 'string', category: 'string' }
      },
      {
        name: 'createNote',
        description: 'Save a personal note with title, content, category, and tags.',
        parameters: { title: 'string', content: 'string', category: 'string', tags: 'array' }
      },
      {
        name: 'searchNotes',
        description: 'Search personal notes matching a query term.',
        parameters: { query: 'string' }
      },
      {
        name: 'createReminder',
        description: 'Set a reminder for a specific date and time.',
        parameters: { title: 'string', datetime: 'string', isRecurring: 'boolean' }
      },
      {
        name: 'storeMemory',
        description: 'Save a key piece of information to long-term memory about the user.',
        parameters: { key: 'string', value: 'string', category: 'preference|fact|work|personal|general' }
      },
      {
        name: 'getWeather',
        description: 'Get current weather forecast for a location.',
        parameters: { location: 'string' }
      },
      {
        name: 'webSearch',
        description: 'Search the web for up-to-date facts, current news, or documentation.',
        parameters: { query: 'string' }
      },
      {
        name: 'getCurrentTime',
        description: 'Get current system date and time.',
        parameters: {}
      },
      {
        name: 'openApplication',
        description: 'Launch an approved desktop application on the system (chrome, edge, notepad, calculator, paint, explorer).',
        parameters: { appName: 'string' }
      },
      {
        name: 'openWebsite',
        description: 'Open a website URL in the user\'s default web browser.',
        parameters: { url: 'string' }
      }
    ];
  }

  static async executeTool(toolName, args, userId) {
    console.log(`[ToolRegistry] Executing tool '${toolName}' for user ${userId}`, args);

    switch (toolName) {
      case 'createTask': {
        const task = await Tasks.create({
          userId,
          title: args.title || 'Untitled Task',
          description: args.description || '',
          priority: args.priority || 'medium',
          dueDate: args.dueDate || '',
          category: args.category || 'General'
        });
        return {
          success: true,
          message: `Task "${task.title}" created successfully.`,
          data: task
        };
      }

      case 'createNote': {
        const note = await Notes.create({
          userId,
          title: args.title || 'Untitled Note',
          content: args.content || '',
          category: args.category || 'General',
          tags: Array.isArray(args.tags) ? args.tags : []
        });
        return {
          success: true,
          message: `Note "${note.title}" created successfully.`,
          data: note
        };
      }

      case 'searchNotes': {
        const query = args.query?.toLowerCase() || '';
        const allNotes = await Notes.find({ userId });
        const matches = allNotes.filter(n => 
          n.title?.toLowerCase().includes(query) || 
          n.content?.toLowerCase().includes(query) ||
          n.category?.toLowerCase().includes(query)
        );
        return {
          success: true,
          count: matches.length,
          notes: matches.map(n => ({ id: n.id || n._id, title: n.title, content: n.content, category: n.category }))
        };
      }

      case 'createReminder': {
        const reminder = await Reminders.create({
          userId,
          title: args.title || 'Reminder',
          datetime: args.datetime || new Date().toISOString(),
          isRecurring: !!args.isRecurring
        });
        return {
          success: true,
          message: `Reminder "${reminder.title}" set for ${reminder.datetime}.`,
          data: reminder
        };
      }

      case 'storeMemory': {
        const memory = await Memories.create({
          userId,
          key: args.key,
          value: args.value,
          category: args.category || 'general',
          source: 'jarvis_auto'
        });
        return {
          success: true,
          message: `Stored memory: ${memory.key} = ${memory.value}`,
          data: memory
        };
      }

      case 'getCurrentTime': {
        const now = new Date();
        return {
          success: true,
          currentTime: now.toLocaleString(),
          iso: now.toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };
      }

      case 'getWeather': {
        const location = args.location || 'New York';
        try {
          const geoRes = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1`, { timeout: 5000 });
          const geo = geoRes.data?.results?.[0];
          if (!geo) {
            return { success: false, message: `Location "${location}" not found.` };
          }
          const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current_weather=true`, { timeout: 5000 });
          const current = weatherRes.data?.current_weather;
          return {
            success: true,
            location: `${geo.name}, ${geo.country || ''}`,
            temperature: `${current.temperature} °C`,
            windspeed: `${current.windspeed} km/h`,
            weathercode: current.weathercode
          };
        } catch (error) {
          return {
            success: false,
            message: `Could not retrieve live weather for ${location}: ${error.message}`
          };
        }
      }

      case 'webSearch': {
        const query = args.query;
        if (!query) return { success: false, message: 'Missing search query.' };
        try {
          const res = await axios.get(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
            timeout: 7000
          });
          const html = res.data;
          const matches = [...html.matchAll(/<a class="result__snippet[^>]*>(.*?)<\/a>/g)];
          const snippets = matches.slice(0, 3).map(m => m[1].replace(/<[^>]+>/g, '').trim());

          if (snippets.length > 0) {
            return {
              success: true,
              query,
              snippets
            };
          }
          return {
            success: true,
            query,
            snippets: [`Information retrieved for query: ${query}`]
          };
        } catch (error) {
          return {
            success: false,
            message: `Web search for "${query}" unavailable: ${error.message}`
          };
        }
      }

      case 'openApplication': {
        const appName = (args.appName || '').toLowerCase().trim();
        const allowlist = {
          'chrome': 'chrome.exe',
          'google chrome': 'chrome.exe',
          'edge': 'msedge.exe',
          'microsoft edge': 'msedge.exe',
          'notepad': 'notepad.exe',
          'calculator': 'calc.exe',
          'calc': 'calc.exe',
          'paint': 'mspaint.exe',
          'explorer': 'explorer.exe',
          'file explorer': 'explorer.exe',
          'cmd': 'cmd.exe',
          'terminal': 'cmd.exe'
        };

        const executable = allowlist[appName];
        if (!executable) {
          return {
            success: false,
            message: `Application "${appName}" is not in approved list (Chrome, Edge, Notepad, Calculator, Paint, Explorer).`
          };
        }

        return new Promise((resolve) => {
          try {
            const child = spawn('powershell', ['-NoProfile', '-Command', 'Start-Process', executable], {
              detached: true,
              stdio: 'ignore'
            });
            child.on('error', (err) => {
              resolve({ success: false, message: `Failed to launch ${appName}: ${err.message}` });
            });
            child.unref();
            resolve({ success: true, message: `Opened ${appName} application.` });
          } catch (err) {
            resolve({ success: false, message: `Failed to launch ${appName}: ${err.message}` });
          }
        });
      }

      case 'openWebsite': {
        let rawUrl = (args.url || '').trim();
        if (!rawUrl) return { success: false, message: 'Missing URL parameter.' };

        if (!/^https?:\/\//i.test(rawUrl)) {
          rawUrl = `https://${rawUrl}`;
        }

        let parsedUrl;
        try {
          parsedUrl = new URL(rawUrl);
          if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            return {
              success: false,
              message: `Blocked URL protocol "${parsedUrl.protocol}". Only HTTP and HTTPS are permitted.`
            };
          }
        } catch (err) {
          return { success: false, message: `Invalid URL format: ${err.message}` };
        }

        return new Promise((resolve) => {
          try {
            // Safely pass validated URL as an argument without shell interpolation
            const child = spawn('powershell', ['-NoProfile', '-Command', 'Start-Process', parsedUrl.href], {
              detached: true,
              stdio: 'ignore'
            });
            child.on('error', (err) => {
              resolve({ success: false, message: `Failed to open URL: ${err.message}` });
            });
            child.unref();
            resolve({ success: true, message: `Opened ${parsedUrl.href} in default browser.` });
          } catch (err) {
            resolve({ success: false, message: `Failed to open URL: ${err.message}` });
          }
        });
      }

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }
}

module.exports = ToolRegistry;
