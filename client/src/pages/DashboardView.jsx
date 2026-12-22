import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Mic,
  CheckSquare,
  Bell,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';
import { api } from '../services/api';

const DashboardView = ({ setActiveTab, onStartChat }) => {
  const { user } = useAuth();
  const { activeProvider, providerStatuses } = useAI();

  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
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
      const [taskRes, noteRes, remRes, memRes] = await Promise.all([
        api.getTasks(),
        api.getNotes(),
        api.getReminders(),
        api.getMemories()
      ]);
      setTasks(taskRes.tasks || []);
      setNotes(noteRes.notes || []);
      setReminders(remRes.reminders || []);
      setMemories(memRes.memories || []);
    } catch (err) {
      console.warn('Dashboard data load error:', err.message);
    }
  };

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onStartChat(quickInput);
    setQuickInput('');
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const pendingTasks = tasks.filter((t) => !t.completed);
  const currentStatus = providerStatuses[activeProvider];
  const isOnline = currentStatus?.available ?? false;

  const stats = [
    {
      label: 'Pending tasks',
      value: pendingTasks.length,
      meta: `${tasks.length} total`,
      tab: 'tasks'
    },
    {
      label: 'Knowledge notes',
      value: notes.length,
      meta: 'Markdown',
      tab: 'notes'
    },
    {
      label: 'Reminders',
      value: reminders.length,
      meta: 'Scheduled',
      tab: 'reminders'
    },
    {
      label: 'Stored memories',
      value: memories.length,
      meta: 'Context active',
      tab: 'memory'
    }
  ];

  const getPriorityColor = (priority) => {
    if (priority === 'high') return 'var(--negative)';
    if (priority === 'medium') return 'var(--warning)';
    return 'var(--positive)';
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            Overview
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            {todayLabel}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('voice')}
            className="btn-secondary"
          >
            <Mic size={16} strokeWidth={1.5} />
            <span>Voice</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className="btn-primary"
          >
            <MessageSquare size={16} strokeWidth={1.5} />
            <span>New chat</span>
          </button>
        </div>
      </div>

      {/* Quick Command Bar */}
      <form onSubmit={handleQuickSubmit} className="surface-card p-3 flex items-center gap-3">
        <input
          type="text"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          placeholder="Ask JARVIS or enter a command"
          className="field-input flex-1"
        />
        <button type="submit" className="btn-primary shrink-0">
          <span>Send</span>
          <ArrowRight size={16} strokeWidth={1.5} />
        </button>
      </form>

      {/* Compact Stat Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => setActiveTab(stat.tab)}
            className="surface-card p-5 text-left hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <div className="text-[13px] text-[var(--text-secondary)]">
              {stat.label}
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-[28px] leading-none font-medium font-mono-num text-[var(--text-primary)]">
                {stat.value}
              </span>
              <span className="text-[12px] text-[var(--text-muted)] font-mono-num">
                {stat.meta}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Asymmetric Main Grid (2 : 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Tasks & Reminders */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pending Tasks */}
          <section className="surface-card p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <CheckSquare size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
                  Pending tasks
                </h2>
                <span className="text-[12px] font-mono-num text-[var(--text-muted)]">
                  {pendingTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className="btn-ghost text-[12px] text-[var(--text-secondary)]"
              >
                <span>View all</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {pendingTasks.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                  No pending tasks
                </div>
              ) : (
                pendingTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id || task._id}
                    className="surface-row px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: getPriorityColor(task.priority) }}
                      />
                      <div className="min-w-0">
                        <p className="text-[14px] text-[var(--text-primary)] truncate">
                          {task.title}
                        </p>
                        {task.dueDate && (
                          <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                            Due {task.dueDate}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-[12px] font-mono-num text-[var(--text-secondary)] px-2 py-0.5 rounded-md bg-[var(--bg-deep)] border border-[var(--border-subtle)] shrink-0">
                      {task.priority}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Scheduled Reminders */}
          <section className="surface-card p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Bell size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
                  Scheduled reminders
                </h2>
                <span className="text-[12px] font-mono-num text-[var(--text-muted)]">
                  {reminders.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                className="btn-ghost text-[12px] text-[var(--text-secondary)]"
              >
                <span>Manage</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {reminders.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                  No scheduled reminders
                </div>
              ) : (
                reminders.slice(0, 4).map((rem) => (
                  <div
                    key={rem.id || rem._id}
                    className="surface-row px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] text-[var(--text-primary)] truncate">
                        {rem.title}
                      </p>
                      <p className="text-[12px] font-mono-num text-[var(--text-muted)] mt-0.5">
                        {rem.datetime}
                      </p>
                    </div>
                    {rem.isRecurring && (
                      <span className="text-[12px] font-mono-num text-[var(--accent)] px-2 py-0.5 rounded-md bg-[var(--accent-muted)] border border-[var(--accent-border)] shrink-0">
                        {rem.recurrencePattern || 'recurring'}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Telemetry & Memory */}
        <div className="space-y-6">
          {/* AI Provider Telemetry */}
          <section className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
                AI engine
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-mono-num text-[var(--text-secondary)]">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: isOnline ? 'var(--positive)' : 'var(--warning)'
                  }}
                />
                {isOnline ? 'online' : 'fallback'}
              </span>
            </div>

            <div className="space-y-3 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Active provider</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {activeProvider}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Local Ollama</span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  {providerStatuses.ollama?.available ? 'connected' : 'unavailable'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('providers')}
              className="btn-secondary w-full"
            >
              Configure providers
            </button>
          </section>

          {/* Long-Term Memory Summary */}
          <section className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
                Memory context
              </h2>
              <span className="text-[12px] font-mono-num text-[var(--text-muted)]">
                {memories.length} entries
              </span>
            </div>

            {memories.length === 0 ? (
              <p className="text-[13px] text-[var(--text-muted)]">
                Facts and preferences saved here are included in conversation context
              </p>
            ) : (
              <div className="space-y-2">
                {memories.slice(0, 3).map((mem) => (
                  <div
                    key={mem.id || mem._id}
                    className="surface-row px-3 py-2 text-[13px]"
                  >
                    <div className="font-medium text-[var(--text-primary)] truncate">
                      {mem.key}
                    </div>
                    <div className="text-[12px] text-[var(--text-secondary)] truncate mt-0.5">
                      {mem.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('memory')}
              className="btn-secondary w-full"
            >
              Manage memory
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
