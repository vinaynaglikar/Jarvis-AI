import React, { useState } from 'react';
import { User, Lock, Mail, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="surface-card w-full max-w-md p-6 space-y-6 border-[var(--border-strong)] relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors"
        >
          <X size={16} strokeWidth={1.5} />
        </button>

        {/* Header */}
        <div className="space-y-1 pr-8">
          <h2 className="text-[20px] font-medium text-[var(--text-primary)]">
            {mode === 'login' ? 'Sign in to JARVIS' : 'Create account'}
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Sync your tasks, notes, reminders, and long-term memory
          </p>
        </div>

        {/* Mode switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-deep)] border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`h-8 rounded-md text-[13px] font-medium transition-colors ${
              mode === 'login'
                ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`h-8 rounded-md text-[13px] font-medium transition-colors ${
              mode === 'register'
                ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="text-[13px] p-3 rounded-lg bg-[#2a1518] border border-[var(--negative)]/40 text-[#f5a3a6]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[var(--text-secondary)]">
                Name
              </label>
              <div className="relative">
                <User
                  size={16}
                  strokeWidth={1.5}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="field-input pl-9"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[13px] text-[var(--text-secondary)]">
              Email
            </label>
            <div className="relative">
              <Mail
                size={16}
                strokeWidth={1.5}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="field-input pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] text-[var(--text-secondary)]">
              Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                strokeWidth={1.5}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="field-input pl-9"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading
              ? 'Authenticating...'
              : mode === 'login'
              ? 'Sign in'
              : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
