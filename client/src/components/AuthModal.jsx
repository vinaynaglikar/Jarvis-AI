import React, { useState } from 'react';
import { Bot, User, Lock, Mail, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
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
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="hud-panel w-full max-w-md p-6 space-y-6 border-[var(--border-cyan)] shadow-[0_0_40px_var(--cyan-glow)] relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-500 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full border border-[var(--cyan-primary)] bg-[var(--cyan-primary)]/10 flex items-center justify-center mx-auto animate-pulse-glow">
            <Bot className="w-6 h-6 text-[var(--cyan-primary)]" />
          </div>
          <h2 className="font-hud font-bold text-xl text-white tracking-wider">
            JARVIS ACCESS AUTHENTICATION
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Authenticate to access your personal dashboard and memories.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-[var(--border-muted)] font-hud text-xs">
          <button
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-2 font-bold transition-all ${
              mode === 'login'
                ? 'text-[var(--cyan-primary)] border-b-2 border-[var(--cyan-primary)]'
                : 'text-slate-500 hover:text-white'
            }`}
          >
            LOGIN
          </button>
          <button
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-2 font-bold transition-all ${
              mode === 'register'
                ? 'text-[var(--cyan-primary)] border-b-2 border-[var(--cyan-primary)]'
                : 'text-slate-500 hover:text-white'
            }`}
          >
            REGISTER
          </button>
        </div>

        {error && (
          <div className="text-xs p-2.5 rounded bg-rose-950/50 border border-rose-700 text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-xs font-sub text-[var(--text-muted)]">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-[var(--text-dim)]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Commander"
                  className="hud-input pl-9 text-xs"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-sub text-[var(--text-muted)]">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-[var(--text-dim)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@jarvis.local"
                className="hud-input pl-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-sub text-[var(--text-muted)]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-[var(--text-dim)]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="hud-input pl-9 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="hud-btn w-full justify-center py-2.5 text-xs font-hud"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'AUTHENTICATING...' : mode === 'login' ? 'ACCESS SYSTEM' : 'CREATE ACCOUNT'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
