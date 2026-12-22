import React, { useState, useEffect } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  Clock,
  Repeat,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';

const RemindersView = () => {
  const [reminders, setReminders] = useState([]);
  const [notificationPermission, setNotificationPermission] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [datetime, setDatetime] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrencePattern, setRecurrencePattern] = useState('daily');

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      const data = await api.getReminders();
      setReminders(data.reminders || []);
    } catch (err) {
      console.warn('Error loading reminders:', err.message);
    }
  };

  const requestBrowserPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
    }
  };

  const handleCreateReminder = async (e) => {
    e.preventDefault();
    if (!title.trim() || !datetime.trim()) return;

    try {
      await api.createReminder({
        title,
        datetime,
        isRecurring,
        recurrencePattern: isRecurring ? recurrencePattern : 'none'
      });

      setTitle('');
      setDatetime('');
      setIsRecurring(false);
      setShowModal(false);
      loadReminders();

      if (notificationPermission === 'granted') {
        new Notification('JARVIS Reminder', {
          body: `${title} at ${datetime}`,
          icon: '/jarvis-icon.svg'
        });
      }
    } catch (err) {
      console.error('Error creating reminder:', err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteReminder(id);
      setReminders(reminders.filter((r) => (r.id || r._id) !== id));
    } catch (err) {
      console.error('Error deleting reminder:', err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            Reminders
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            Scheduled alerts and recurring reminders
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>Set reminder</span>
        </button>
      </div>

      {/* Browser Notification Permission */}
      {notificationPermission !== 'granted' && (
        <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[13px] text-[var(--text-secondary)]">
            <AlertTriangle size={16} strokeWidth={1.5} className="text-[var(--warning)] shrink-0" />
            <span>
              Browser notifications are {notificationPermission}
            </span>
          </div>

          {notificationPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={requestBrowserPermission}
              className="btn-secondary h-8 px-3 text-[12px] shrink-0"
            >
              Enable notifications
            </button>
          )}
        </div>
      )}

      {/* Reminders List */}
      <div className="space-y-2">
        {reminders.length === 0 ? (
          <div className="surface-card p-12 text-center space-y-2">
            <Bell size={24} strokeWidth={1.5} className="text-[var(--text-muted)] mx-auto" />
            <p className="text-[14px] font-medium text-[var(--text-primary)]">
              No scheduled reminders
            </p>
            <p className="text-[13px] text-[var(--text-muted)]">
              Set a reminder above or ask JARVIS in chat
            </p>
          </div>
        ) : (
          reminders.map((rem) => {
            const remId = rem.id || rem._id;
            return (
              <div
                key={remId}
                className="surface-card px-4 py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
                    <Bell size={16} strokeWidth={1.5} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                      {rem.title}
                    </h3>
                    <div className="flex items-center gap-3 text-[12px] text-[var(--text-muted)] mt-0.5">
                      <span className="inline-flex items-center gap-1.5 font-mono-num">
                        <Clock size={14} strokeWidth={1.5} />
                        <span>{rem.datetime}</span>
                      </span>
                      {rem.isRecurring && (
                        <span className="inline-flex items-center gap-1 text-[var(--accent)] font-mono-num">
                          <Repeat size={14} strokeWidth={1.5} />
                          <span>{rem.recurrencePattern}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(remId)}
                  className="btn-ghost h-8 w-8 px-0 text-[var(--text-muted)] hover:text-[var(--negative)] shrink-0"
                  title="Delete reminder"
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="surface-card w-full max-w-md p-6 space-y-5 border-[var(--border-strong)]">
            <h2 className="text-[18px] font-medium text-[var(--text-primary)]">
              Set reminder
            </h2>

            <form onSubmit={handleCreateReminder} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Weekly team sync"
                  className="field-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Date & time
                </label>
                <input
                  type="text"
                  required
                  value={datetime}
                  onChange={(e) => setDatetime(e.target.value)}
                  placeholder="2026-12-23 09:00"
                  className="field-input"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="recurringCheck"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <label htmlFor="recurringCheck" className="text-[13px] text-[var(--text-primary)]">
                  Recurring reminder
                </label>
              </div>

              {isRecurring && (
                <div className="space-y-1.5">
                  <label className="block text-[13px] text-[var(--text-secondary)]">
                    Repeat
                  </label>
                  <select
                    value={recurrencePattern}
                    onChange={(e) => setRecurrencePattern(e.target.value)}
                    className="field-input text-[13px]"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RemindersView;
