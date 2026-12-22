import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Mic,
  CheckSquare,
  Brain,
  Cpu
} from 'lucide-react';

const MobileNav = ({ activeTab, setActiveTab }) => {
  const items = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'voice', label: 'Voice', icon: Mic },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'providers', label: 'Providers', icon: Cpu }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[var(--bg-deep)] border-t border-[var(--border-subtle)] flex items-center justify-around z-40 md:hidden px-2">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center gap-1 px-2 py-1 rounded-lg transition-colors ${
              isActive
                ? 'text-[var(--accent)] font-medium'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <Icon size={16} strokeWidth={1.5} />
            <span className="text-[11px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default MobileNav;
