import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Mic,
  CheckSquare,
  FileText,
  Brain,
  Cpu
} from 'lucide-react';

const MobileNav = ({ activeTab, setActiveTab }) => {
  const items = [
    { id: 'dashboard', label: 'Dash', icon: LayoutDashboard },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'voice', label: 'Voice', icon: Mic },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'providers', label: 'AI', icon: Cpu }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-[var(--bg-secondary)] border-t border-[var(--border-muted)] flex items-center justify-around z-40 md:hidden px-2 backdrop-blur-lg">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
              isActive ? 'text-[var(--cyan-primary)] font-bold' : 'text-slate-400'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-sub">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default MobileNav;
