import React, { useState, useEffect } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  Clock,
  Repeat,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';

const RemindersView = () => {
  const [reminders, setReminders] = useState([]);
  const [notificationPermission, setNotificationPermission] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [datetime, setDatetime] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrencePattern, setRecurrencePattern] = useState('none');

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

      // Trigger test browser notification if permitted
      if (notificationPermission === 'granted') {
        new Notification('JARVIS Reminder Created', {
          body: `Reminder set: "${title}" at ${datetime}`,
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
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-white flex items-center gap-3">
            <Bell className="w-7 h-7 text-amber-400" />
            <span>JARVIS SYSTEM REMINDERS</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Set time-sensitive notifications and recurring alerts.
          </p>
        </div>

        <button onClick={() => setShowModal(true)} className="hud-btn text-xs py-2 px-4">
          <Plus className="w-4 h-4" />
          <span>SET REMINDER</span>
        </button>
      </div>

      {/* Browser Notification Permission Alert Box */}
      {notificationPermission !== 'granted' && (
        <div className="hud-panel p-4 flex items-center justify-between border-amber-500/40 bg-amber-950/20 text-amber-300 text-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Browser notifications are currently {notificationPermission}. Enable notifications to receive pop-up alerts from JARVIS.
            </span>
          </div>

          {notificationPermission !== 'unsupported' && (
            <button
              onClick={requestBrowserPermission}
              className="hud-btn text-[11px] py-1 px-3 bg-amber-500/20 border-amber-500 text-amber-300"
            >
              ENABLE NOTIFICATIONS
            </button>
          )}
        </div>
      )}

      {/* Reminders List */}
      <div className="space-y-3">
        {reminders.length === 0 ? (
          <div className="hud-panel p-12 text-center space-y-3">
            <Bell className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="font-hud text-sm text-[var(--text-muted)]">NO SCHEDULED REMINDERS</p>
            <p className="text-xs text-[var(--text-dim)]">
              Ask JARVIS "Remind me at 8 PM to study Java" or create one above.
            </p>
          </div>
        ) : (
          reminders.map((rem) => {
            const remId = rem.id || rem._id;
            return (
              <div
                key={remId}
                className="hud-panel p-4 flex items-center justify-between gap-4 bg-black/40"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm text-white">{rem.title}</h4>
                    <div className="flex items-center gap-3 text-xs text-[var(--text-dim)] font-sub mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        <span>{rem.datetime}</span>
                      </span>
                      {rem.isRecurring && (
                        <span className="flex items-center gap-1 text-cyan-400">
                          <Repeat className="w-3 h-3" />
                          <span className="uppercase">{rem.recurrencePattern}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(remId)}
                  className="text-slate-500 hover:text-rose-400 p-2 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="hud-panel w-full max-w-md p-6 space-y-4 border-[var(--border-cyan)]">
            <h3 className="font-hud font-bold text-lg text-white">SET NEW REMINDER</h3>

            <form onSubmit={handleCreateReminder} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Reminder Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Study Java Collections"
                  className="hud-input text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Date & Time *</label>
                <input
                  type="text"
                  required
                  value={datetime}
                  onChange={(e) => setDatetime(e.target.value)}
                  placeholder="e.g. Today at 8:00 PM or 2026-09-30 20:00"
                  className="hud-input text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="recurringCheck"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="accent-[var(--cyan-primary)]"
                />
                <label htmlFor="recurringCheck" className="text-xs font-sub text-white">
                  Recurring Reminder
                </label>
              </div>

              {isRecurring && (
                <div className="space-y-1">
                  <label className="text-xs font-sub text-[var(--text-muted)]">Pattern</label>
                  <select
                    value={recurrencePattern}
                    onChange={(e) => setRecurrencePattern(e.target.value)}
                    className="hud-input text-xs bg-slate-900"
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
                  className="hud-btn-ghost text-xs py-2 px-4"
                >
                  CANCEL
                </button>
                <button type="submit" className="hud-btn text-xs py-2 px-4">
                  SAVE REMINDER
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
