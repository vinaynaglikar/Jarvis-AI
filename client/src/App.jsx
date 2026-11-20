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
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [initialChatPrompt, setInitialChatPrompt] = useState('');

  const handleStartChatWithPrompt = (promptText) => {
    setInitialChatPrompt(promptText);
    setActiveTab('chat');
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[var(--bg-primary)] flex items-center justify-center font-hud text-[var(--cyan-primary)] text-sm animate-pulse">
        INITIALIZING JARVIS PROTOCOLS...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] flex flex-col">
      <Navbar
        onOpenAuth={() => setIsAuthOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 md:pb-6">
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
