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

const Sidebar = ({ activeTab, setActiveTab, onOpenAuth }) => {
  const { user, logout } = useAuth();

  const sections = [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'chat', label: 'Chat', icon: MessageSquare },
        { id: 'voice', label: 'Voice', icon: Mic }
      ]
    },
    {
      label: 'Organize',
      items: [
        { id: 'tasks', label: 'Tasks', icon: CheckSquare },
        { id: 'notes', label: 'Notes', icon: FileText },
        { id: 'reminders', label: 'Reminders', icon: Bell },
        { id: 'memory', label: 'Memory', icon: Brain }
      ]
    },
    {
      label: 'System',
      items: [
        { id: 'providers', label: 'Providers', icon: Cpu },
        { id: 'settings', label: 'Settings', icon: Settings }
      ]
    }
  ];

  return (
    <aside className="w-60 border-r border-[var(--border-subtle)] bg-[var(--bg-deep)] flex-col justify-between p-4 shrink-0 hidden md:flex overflow-y-auto">
      <nav className="flex flex-col">
        {sections.map((section, idx) => (
          <div key={section.label} className={idx === 0 ? '' : 'mt-6'}>
            <div className="px-3 mb-2 text-[12px] font-medium text-[var(--text-muted)]">
              {section.label}
            </div>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full h-9 px-3 rounded-lg flex items-center gap-3 text-[14px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] font-medium border border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]/60 hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    <Icon
                      size={16}
                      strokeWidth={1.5}
                      className={`shrink-0 ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom account status */}
      <div className="pt-4 mt-4 border-t border-[var(--border-subtle)] space-y-2">
        <div className="px-3 flex items-center justify-between text-[12px]">
          <span className="text-[var(--text-secondary)] truncate">
            {user?.name || 'Guest'}
          </span>
          <span className="font-mono-num text-[var(--text-muted)]">
            {user?.isGuest ? 'guest' : 'active'}
          </span>
        </div>

        {user && !user.isGuest ? (
          <button
            type="button"
            onClick={logout}
            className="w-full h-8 px-3 rounded-lg flex items-center gap-2 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <LogOut size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            <span>Sign out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full btn-secondary h-8 text-[13px]"
          >
            Sign in
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
