import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Mic,
  CheckSquare,
  FileText,
  Bell,
  Brain,
  Cpu,
  Settings,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'Chat System', icon: MessageSquare },
    { id: 'voice', label: 'Voice Assistant', icon: Mic },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'reminders', label: 'Reminders', icon: Bell },
    { id: 'memory', label: 'Memory System', icon: Brain },
    { id: 'providers', label: 'AI Providers', icon: Cpu },
    { id: 'settings', label: 'Settings & Profile', icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-[var(--border-muted)] bg-[var(--bg-secondary)] flex flex-col justify-between h-[calc(100vh-4rem)] p-3 shrink-0 hidden md:flex">
      {/* Nav List */}
      <nav className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-hud uppercase tracking-widest text-[var(--text-dim)]">
          System Core
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-sub text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[var(--cyan-primary)]/15 text-[var(--cyan-primary)] border border-[var(--border-cyan)] shadow-[0_0_12px_var(--cyan-glow)]'
                  : 'text-[var(--text-muted)] hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[var(--cyan-primary)]' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom User status / Logout */}
      {user && (
        <div className="pt-3 border-t border-[var(--border-muted)] space-y-2">
          <div className="px-3 py-1 flex items-center justify-between text-xs">
            <span className="text-[var(--text-dim)] font-sub">Status: Active</span>
            <span className="text-emerald-400 font-mono text-[10px]">AUTH OK</span>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-sub font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>DISCONNECT / LOGOUT</span>
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
