import React from 'react';
import { Bot, User, Volume2, VolumeX, Sparkles, LogIn, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';

const Navbar = ({ onOpenAuth, activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const { activeProvider, providerStatuses, isSpeaking, stopSpeaking, autoSpeak, setAutoSpeak } = useAI();

  const currentStatus = providerStatuses[activeProvider];
  const isOnline = currentStatus?.available ?? false;

  return (
    <header className="h-16 border-b border-[var(--border-muted)] bg-[var(--bg-secondary)] px-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md shadow-lg">
      {/* Left logo / status */}
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
        <div className="relative flex items-center justify-center w-10 h-10 rounded-full border border-[var(--cyan-primary)] bg-black/50 shadow-[0_0_15px_var(--cyan-glow)]">
          <Bot className="w-5 h-5 text-[var(--cyan-primary)] animate-pulse" />
        </div>
        <div>
          <h1 className="font-hud font-bold text-lg text-white tracking-widest flex items-center gap-2">
            JARVIS
            <span className="text-[10px] font-sub font-semibold px-2 py-0.5 rounded-full bg-[var(--cyan-primary)]/10 text-[var(--cyan-primary)] border border-[var(--border-cyan)]">
              v1.0
            </span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-sub text-[var(--text-muted)]">
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'}`}></span>
            <span>{activeProvider.toUpperCase()}</span>
            <span className="text-[var(--text-dim)]">•</span>
            <span className="text-slate-400">{isOnline ? 'ONLINE' : 'LOCAL FALLBACK'}</span>
          </div>
        </div>
      </div>

      {/* Quick Controls */}
      <div className="flex items-center gap-3">
        {/* Voice auto-speak toggle */}
        <button
          onClick={() => {
            if (isSpeaking) stopSpeaking();
            setAutoSpeak(!autoSpeak);
          }}
          title={autoSpeak ? "Auto-speak Enabled" : "Auto-speak Disabled"}
          className={`hud-btn-ghost px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
            autoSpeak ? 'text-[var(--cyan-primary)] border-[var(--border-cyan)] shadow-[0_0_10px_var(--cyan-glow)]' : 'text-[var(--text-dim)]'
          }`}
        >
          {autoSpeak ? <Volume2 className="w-4 h-4 text-[var(--cyan-primary)]" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline font-sub">{autoSpeak ? 'VOICE ON' : 'VOICE MUTED'}</span>
        </button>

        {/* Voice mode shortcut */}
        <button
          onClick={() => setActiveTab('voice')}
          className={`hud-btn text-xs py-1.5 px-3 ${activeTab === 'voice' ? 'hud-panel-cyan' : ''}`}
        >
          <Sparkles className="w-4 h-4 text-[var(--cyan-primary)]" />
          <span className="hidden sm:inline font-sub uppercase font-bold">VOICE MODE</span>
        </button>

        {/* User Account / Login Button */}
        {user && !user.isGuest ? (
          <button
            onClick={() => setActiveTab('settings')}
            className="flex items-center gap-2 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 px-3 py-1.5 rounded-lg text-xs transition-all"
          >
            <div className="w-6 h-6 rounded-full bg-[var(--cyan-primary)]/20 text-[var(--cyan-primary)] flex items-center justify-center font-hud text-xs font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <span className="font-sub font-semibold text-white hidden md:inline">{user.name}</span>
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="hud-btn text-xs py-1.5 px-4 font-hud uppercase tracking-wider bg-gradient-to-r from-[var(--cyan-primary)]/20 to-purple-600/20"
          >
            <LogIn className="w-4 h-4 text-[var(--cyan-primary)]" />
            <span>LOGIN / ACCESS</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
