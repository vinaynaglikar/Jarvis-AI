import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const SettingsView = () => {
  const { user, updateUserProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en-US');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [profileMsg, setProfileMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await updateUserProfile({ name, preferredLanguage });
      setProfileMsg('Profile saved');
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
      setPassMsg({ type: 'success', text: 'Password updated' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
          Settings
        </h1>
        <p className="text-[13px] text-[var(--text-secondary)] mt-1">
          Account profile, language, and password settings
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Profile Card */}
        <section className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <User size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
              Profile
            </h2>
          </div>

          {profileMsg && (
            <div className="text-[13px] p-3 rounded-lg bg-[var(--accent-muted)] border border-[var(--accent-border)] text-[var(--accent)]">
              {profileMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[var(--text-secondary)]">
                Display name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="field-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] text-[var(--text-secondary)]">
                Email
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="field-input opacity-60 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] text-[var(--text-secondary)]">
                Speech language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="field-input text-[13px]"
              >
                <option value="en-US">English (United States)</option>
                <option value="en-GB">English (United Kingdom)</option>
                <option value="es-ES">Spanish (Español)</option>
                <option value="fr-FR">French (Français)</option>
                <option value="de-DE">German (Deutsch)</option>
              </select>
            </div>

            <button type="submit" className="btn-primary w-full">
              Save profile
            </button>
          </form>
        </section>

        {/* Security Card */}
        <section className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <Lock size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
              Password
            </h2>
          </div>

          {passMsg.text && (
            <div
              className={`text-[13px] p-3 rounded-lg border ${
                passMsg.type === 'success'
                  ? 'bg-[#12261e] border-[var(--positive)]/40 text-[#8ce0b7]'
                  : 'bg-[#2a1518] border-[var(--negative)]/40 text-[#f5a3a6]'
              }`}
            >
              {passMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[var(--text-secondary)]">
                Current password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="field-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] text-[var(--text-secondary)]">
                New password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="field-input"
              />
            </div>

            <button type="submit" className="btn-primary w-full">
              Update password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default SettingsView;
