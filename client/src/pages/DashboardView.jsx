import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Mic,
  CheckSquare,
  FileText,
  Bell,
  Brain,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';
import { api } from '../services/api';

const DashboardView = ({ setActiveTab, onStartChat }) => {
  const { user } = useAuth();
  const { activeProvider, providerStatuses } = useAI();

  const [tasks, setTasks] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [memories, setMemories] = useState([]);
  const [quickInput, setQuickInput] = useState('');

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      const [taskRes, remRes, memRes] = await Promise.all([
        api.getTasks(),
        api.getReminders(),
        api.getMemories()
      ]);
      setTasks(taskRes.tasks || []);
      setReminders(remRes.reminders || []);
      setMemories(memRes.memories || []);
    } catch (err) {
      console.warn('Dashboard data load error:', err.message);
    }
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onStartChat(quickInput);
    setQuickInput('');
  };

  const currentStatus = providerStatuses[activeProvider];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Hero Greeting Panel */}
      <div className="hud-panel p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-[var(--bg-secondary)] via-slate-900 to-[#0c1428] border border-[var(--border-cyan)]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--cyan-primary)]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[var(--cyan-primary)] font-sub text-xs uppercase tracking-widest font-bold mb-1">
              <Activity className="w-4 h-4 animate-pulse" />
              <span>JARVIS CORE SYSTEMS READY</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-hud font-extrabold text-white tracking-wide">
              {getTimeGreeting()}, <span className="text-[var(--cyan-primary)]">{user?.name || 'Commander'}</span>
            </h1>
            <p className="text-[var(--text-muted)] text-sm sm:text-base mt-2 max-w-xl">
              I am online and ready to assist with communications, tasks, note organization, and system automation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('voice')}
              className="hud-btn animate-pulse-glow"
            >
              <Mic className="w-5 h-5 text-[var(--cyan-primary)]" />
              <span>LAUNCH VOICE MODE</span>
            </button>
          </div>
        </div>

        {/* Quick Query Bar */}
        <form onSubmit={handleQuickSubmit} className="mt-6 relative">
          <div className="relative flex items-center">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Ask JARVIS anything or state a task (e.g. 'Create task to study Java tomorrow')..."
              className="hud-input pl-4 pr-32 py-3.5 text-sm sm:text-base rounded-xl border border-[var(--border-cyan)] bg-black/50 shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-2 hud-btn py-2 px-4 text-xs font-hud uppercase"
            >
              <span>SEND</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Quick Action Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <button
          onClick={() => setActiveTab('chat')}
          className="hud-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--border-cyan)] group transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-[var(--cyan-primary)]/10 text-[var(--cyan-primary)] flex items-center justify-center group-hover:scale-110 transition-transform">
            <MessageSquare className="w-6 h-6" />
          </div>
          <span className="font-sub font-bold text-sm text-white">NEW CHAT</span>
          <span className="text-[11px] text-[var(--text-dim)]">Text Conversation</span>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className="hud-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--border-cyan)] group transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <CheckSquare className="w-6 h-6" />
          </div>
          <span className="font-sub font-bold text-sm text-white">CREATE TASK</span>
          <span className="text-[11px] text-[var(--text-dim)]">Manage Agenda</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className="hud-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--border-cyan)] group transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6" />
          </div>
          <span className="font-sub font-bold text-sm text-white">CREATE NOTE</span>
          <span className="text-[11px] text-[var(--text-dim)]">Markdown Knowledge</span>
        </button>

        <button
          onClick={() => setActiveTab('reminders')}
          className="hud-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--border-cyan)] group transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Bell className="w-6 h-6" />
          </div>
          <span className="font-sub font-bold text-sm text-white">SET REMINDER</span>
          <span className="text-[11px] text-[var(--text-dim)]">Schedule Alert</span>
        </button>
      </div>

      {/* Main Dashboard Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Tasks & Reminders) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks */}
          <div className="hud-panel p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-muted)]">
              <h3 className="font-hud font-bold text-base text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-purple-400" />
                <span>PENDING TASKS ({tasks.filter(t => !t.completed).length})</span>
              </h3>
              <button
                onClick={() => setActiveTab('tasks')}
                className="text-xs font-sub text-[var(--cyan-primary)] hover:underline flex items-center gap-1"
              >
                <span>VIEW ALL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {tasks.filter(t => !t.completed).length === 0 ? (
                <div className="text-center py-6 text-[var(--text-dim)] text-xs font-sub">
                  No pending tasks for today. You are all caught up!
                </div>
              ) : (
                tasks.filter(t => !t.completed).slice(0, 4).map((task) => (
                  <div key={task.id || task._id} className="flex items-center justify-between p-3 rounded-lg bg-black/30 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${
                        task.priority === 'high' ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : task.priority === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}></span>
                      <div>
                        <p className="text-sm text-white font-medium">{task.title}</p>
                        {task.dueDate && <p className="text-xs text-[var(--text-dim)]">Due: {task.dueDate}</p>}
                      </div>
                    </div>
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded font-hud border border-slate-700 text-slate-400">
                      {task.priority}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Reminders overview */}
          <div className="hud-panel p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-muted)]">
              <h3 className="font-hud font-bold text-base text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>SCHEDULED REMINDERS ({reminders.length})</span>
              </h3>
              <button
                onClick={() => setActiveTab('reminders')}
                className="text-xs font-sub text-[var(--cyan-primary)] hover:underline flex items-center gap-1"
              >
                <span>MANAGE</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {reminders.length === 0 ? (
                <div className="text-center py-6 text-[var(--text-dim)] text-xs font-sub">
                  No active reminders configured.
                </div>
              ) : (
                reminders.slice(0, 3).map((rem) => (
                  <div key={rem.id || rem._id} className="flex items-center justify-between p-3 rounded-lg bg-black/30 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                      <div>
                        <p className="text-sm text-white font-medium">{rem.title}</p>
                        <p className="text-xs text-[var(--text-dim)]">{rem.datetime}</p>
                      </div>
                    </div>
                    {rem.isRecurring && (
                      <span className="text-[10px] font-sub text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/50 border border-cyan-800">
                        RECURRING
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (AI Status & Memory HUD) */}
        <div className="space-y-6">
          {/* AI Provider Status Card */}
          <div className="hud-panel p-5 border-[var(--border-cyan)]">
            <h3 className="font-hud font-bold text-sm text-white uppercase tracking-wider pb-3 border-b border-[var(--border-muted)] flex items-center justify-between">
              <span>AI PROVIDER TELEMETRY</span>
              <Zap className="w-4 h-4 text-[var(--cyan-primary)]" />
            </h3>

            <div className="mt-4 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-muted)] font-sub">Active Engine</span>
                <span className="font-hud font-bold text-[var(--cyan-primary)]">{activeProvider.toUpperCase()}</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-muted)] font-sub">Status</span>
                <span className={`font-mono text-[11px] font-bold ${currentStatus?.available ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {currentStatus?.available ? '● ONLINE' : '○ FALLBACK / DISCONNECTED'}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-muted)] font-sub">Local Ollama</span>
                <span className="text-slate-300 font-mono">
                  {providerStatuses.ollama?.available ? 'Connected' : 'Unavailable'}
                </span>
              </div>

              <div className="pt-2 border-t border-[var(--border-muted)]">
                <button
                  onClick={() => setActiveTab('providers')}
                  className="w-full hud-btn-ghost text-xs py-1.5 justify-center"
                >
                  CONFIGURE PROVIDERS
                </button>
              </div>
            </div>
          </div>

          {/* Long-term memory summary */}
          <div className="hud-panel p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-muted)]">
              <h3 className="font-hud font-bold text-sm text-white flex items-center gap-2">
                <Brain className="w-4 h-4 text-cyan-400" />
                <span>LONG-TERM MEMORY</span>
              </h3>
              <span className="text-xs font-mono font-bold text-[var(--cyan-primary)]">
                {memories.length} ENTRIES
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] mt-3">
              JARVIS actively incorporates your preferences, background facts, and saved context into responses.
            </p>

            <div className="mt-4 space-y-2">
              {memories.slice(0, 3).map((mem) => (
                <div key={mem.id || mem._id} className="text-xs p-2 rounded bg-black/40 border border-slate-800">
                  <span className="font-bold text-[var(--cyan-primary)]">{mem.key}:</span>{' '}
                  <span className="text-slate-300">{mem.value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveTab('memory')}
              className="w-full mt-3 hud-btn-ghost text-xs py-1.5 justify-center"
            >
              MANAGE MEMORIES
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
