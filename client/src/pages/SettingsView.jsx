import React, { useState } from 'react';
import {
  Settings,
  User,
  Lock,
  Globe,
  Palette,
  Shield,
  Check,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const SettingsView = () => {
  const { user, updateUserProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en-US');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [profileMsg, setProfileMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await updateUserProfile({ name, preferredLanguage });
      setProfileMsg('Profile settings saved successfully.');
    } catch (err) {
      setProfileMsg(`Error: ${err.message}`);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg({ type: '', text: '' });
    if (!currentPassword || !newPassword) return;

    try {
      await api.changePassword(currentPassword, newPassword);
      setPassMsg({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-white flex items-center gap-3">
          <Settings className="w-7 h-7 text-[var(--cyan-primary)]" />
          <span>JARVIS CONFIGURATION & PROFILE</span>
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Manage system preferences, security credentials, and privacy options.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="hud-panel p-6 space-y-4">
          <h3 className="font-hud font-bold text-sm text-white flex items-center gap-2 pb-3 border-b border-[var(--border-muted)]">
            <User className="w-4 h-4 text-[var(--cyan-primary)]" />
            <span>USER PROFILE & PREFERENCES</span>
          </h3>

          {profileMsg && (
            <div className="text-xs p-2 rounded bg-[var(--cyan-primary)]/10 text-[var(--cyan-primary)] border border-[var(--border-cyan)]">
              {profileMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-sub text-[var(--text-muted)]">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="hud-input text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-sub text-[var(--text-muted)]">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="hud-input text-xs opacity-60 bg-black/40 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-sub text-[var(--text-muted)]">Preferred Speech Language</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="hud-input text-xs bg-slate-900"
              >
                <option value="en-US">English (United States)</option>
                <option value="en-GB">English (United Kingdom)</option>
                <option value="es-ES">Spanish (Español)</option>
                <option value="fr-FR">French (Français)</option>
                <option value="de-DE">German (Deutsch)</option>
              </select>
            </div>

            <button type="submit" className="hud-btn text-xs py-2 px-4 w-full justify-center">
              SAVE PROFILE
            </button>
          </form>
        </div>

        {/* Security / Password Card */}
        <div className="hud-panel p-6 space-y-4">
          <h3 className="font-hud font-bold text-sm text-white flex items-center gap-2 pb-3 border-b border-[var(--border-muted)]">
            <Lock className="w-4 h-4 text-purple-400" />
            <span>SECURITY & CREDENTIALS</span>
          </h3>

          {passMsg.text && (
            <div
              className={`text-xs p-2 rounded border ${
                passMsg.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-700 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-700 text-rose-300'
              }`}
            >
              {passMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-sub text-[var(--text-muted)]">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="hud-input text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-sub text-[var(--text-muted)]">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="hud-input text-xs"
              />
            </div>

            <button type="submit" className="hud-btn text-xs py-2 px-4 w-full justify-center">
              UPDATE PASSWORD
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
