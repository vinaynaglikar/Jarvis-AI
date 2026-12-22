import React from 'react';
import { Mic, Volume2, VolumeX, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';

const Navbar = ({ onOpenAuth, activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const {
    activeProvider,
    providerStatuses,
    isSpeaking,
    stopSpeaking,
    autoSpeak,
    setAutoSpeak
  } = useAI();

  const currentStatus = providerStatuses[activeProvider];
  const isOnline = currentStatus?.available ?? false;

  return (
    <header className="h-14 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-deep)] px-4 md:px-6 flex items-center justify-between z-40">
      {/* Brand + live engine signature */}
      <div className="flex items-center gap-4 min-w-0">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer rounded-lg py-1 pr-2 hover:opacity-90 transition-opacity"
        >
          <img
            src="/jarvis-icon.svg"
            alt="JARVIS"
            className="w-7 h-7 shrink-0"
          />
          <span className="font-semibold text-[16px] leading-none tracking-[-0.01em] text-[var(--text-primary)]">
            JARVIS
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-[var(--border-subtle)] text-[12px] font-mono-num text-[var(--text-secondary)]">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{
              backgroundColor: isOnline ? 'var(--positive)' : 'var(--warning)'
            }}
          />
          <span>{activeProvider}</span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="text-[var(--text-muted)]">
            {isOnline ? 'online' : 'fallback'}
          </span>
        </div>
      </div>

      {/* Quiet utility controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (isSpeaking) stopSpeaking();
            setAutoSpeak(!autoSpeak);
          }}
          title={autoSpeak ? 'Disable auto-speak' : 'Enable auto-speak'}
          className={`btn-ghost text-[13px] ${
            autoSpeak ? 'text-[var(--accent)] bg-[var(--bg-raised)]' : ''
          }`}
        >
          {autoSpeak ? (
            <Volume2 size={16} strokeWidth={1.5} />
          ) : (
            <VolumeX size={16} strokeWidth={1.5} />
          )}
          <span className="hidden sm:inline">
            {autoSpeak ? 'Speech on' : 'Speech off'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('voice')}
          className={`btn-secondary h-8 px-3 text-[13px] ${
            activeTab === 'voice'
              ? 'border-[var(--accent-border)] text-[var(--accent)]'
              : ''
          }`}
        >
          <Mic size={16} strokeWidth={1.5} />
          <span className="hidden sm:inline">Voice</span>
        </button>

        {user && !user.isGuest ? (
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="btn-ghost h-8 px-2.5 text-[13px] text-[var(--text-primary)]"
          >
            <span className="w-6 h-6 rounded-md bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[12px] font-medium flex items-center justify-center">
              {user.name?.charAt(0).toUpperCase()}
            </span>
            <span className="hidden md:inline font-medium">{user.name}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="btn-ghost h-8 px-3 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <LogIn size={16} strokeWidth={1.5} />
            <span>Sign in</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
