import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AIProvider } from './context/AIContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import AuthModal from './components/AuthModal';

import DashboardView from './pages/DashboardView';
import ChatView from './pages/ChatView';
import VoiceView from './pages/VoiceView';
import TasksView from './pages/TasksView';
import NotesView from './pages/NotesView';
import RemindersView from './pages/RemindersView';
import MemoryView from './pages/MemoryView';
import ProvidersView from './pages/ProvidersView';
import SettingsView from './pages/SettingsView';

const MainAppContent = () => {
  const { loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [initialChatPrompt, setInitialChatPrompt] = useState('');

  const handleStartChatWithPrompt = (promptText) => {
    setInitialChatPrompt(promptText);
    setActiveTab('chat');
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[var(--bg-primary)] flex items-center justify-center text-[13px] font-mono-num text-[var(--text-secondary)]">
        Loading workspace
      </div>
    );
  }

  const isChat = activeTab === 'chat';

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <Navbar
        onOpenAuth={() => setIsAuthOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

        <main
          className={`flex-1 min-h-0 p-4 md:p-6 ${
            isChat
              ? 'overflow-hidden pb-20 md:pb-6 flex flex-col'
              : 'overflow-y-auto pb-20 md:pb-8'
          }`}
        >
          {activeTab === 'dashboard' && (
            <DashboardView
              setActiveTab={setActiveTab}
              onStartChat={handleStartChatWithPrompt}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView initialPrompt={initialChatPrompt} />
          )}

          {activeTab === 'voice' && <VoiceView />}
          {activeTab === 'tasks' && <TasksView />}
          {activeTab === 'notes' && <NotesView />}
          {activeTab === 'reminders' && <RemindersView />}
          {activeTab === 'memory' && <MemoryView />}
          {activeTab === 'providers' && <ProvidersView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AIProvider>
        <MainAppContent />
      </AIProvider>
    </AuthProvider>
  );
}
