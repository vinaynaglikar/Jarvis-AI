import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  RotateCcw,
  Mic,
  MicOff,
  Volume2,
  Bot,
  User,
  Zap,
  Square,
  MessageSquare,
  Search
} from 'lucide-react';
import { marked } from 'marked';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';
import { api } from '../services/api';

const ChatView = ({ initialPrompt }) => {
  const { user } = useAuth();
  const {
    activeProvider,
    activeModel,
    speakText,
    autoSpeak,
    startListening,
    stopListening,
    isListening,
    transcript
  } = useAI();

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (initialPrompt) {
      handleNewConversation(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    if (activeConvId) {
      loadMessages(activeConvId);
    }
  }, [activeConvId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  useEffect(() => {
    if (transcript && isListening) {
      setInput(transcript);
    }
  }, [transcript, isListening]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      const data = await api.getConversations();
      const convs = data.conversations || [];
      setConversations(convs);
      if (convs.length > 0 && !activeConvId) {
        setActiveConvId(convs[0].id || convs[0]._id);
      }
    } catch (err) {
      console.warn('Failed to load conversations:', err.message);
    }
  };

  const loadMessages = async (convId) => {
    try {
      const data = await api.getMessages(convId);
      setMessages(data.messages || []);
    } catch (err) {
      console.warn('Failed to load messages:', err.message);
    }
  };

  const handleNewConversation = async (promptText = '') => {
    try {
      const data = await api.createConversation('New Conversation');
      const newConv = data.conversation;
      setConversations([newConv, ...conversations]);
      setActiveConvId(newConv.id || newConv._id);
      setMessages([]);
      if (promptText) {
        sendMessage(promptText, newConv.id || newConv._id);
      }
    } catch (err) {
      console.error('Error creating new conversation:', err.message);
    }
  };

  const sendMessage = async (textToSend = input, targetConvId = activeConvId) => {
    const text = textToSend.trim();
    if (!text || isGenerating) return;

    setInput('');
    setIsGenerating(true);

    // Optimistic user message append
    const tempUserMsg = {
      id: 'temp-' + Date.now(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString()
    };

    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const data = await api.sendMessage({
        conversationId: targetConvId,
        content: text,
        providerPreference: activeProvider,
        modelPreference: activeModel
      });

      if (data.conversationId && data.conversationId !== activeConvId) {
        setActiveConvId(data.conversationId);
      }

      // Append assistant response
      setMessages((prev) => [
        ...prev.filter((m) => !m.id?.startsWith('temp-')),
        data.userMessage,
        data.assistantMessage
      ]);

      loadConversations();

      if (autoSpeak && data.assistantMessage?.content) {
        speakText(data.assistantMessage.content);
      }
    } catch (err) {
      const errorMsg = {
        id: 'err-' + Date.now(),
        role: 'assistant',
        content: `**JARVIS Error**: ${err.message}`,
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      sendMessage(lastUserMsg.content);
    }
  };

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    try {
      await api.deleteConversation(convId);
      const updated = conversations.filter((c) => (c.id || c._id) !== convId);
      setConversations(updated);
      if (activeConvId === convId) {
        setActiveConvId(updated.length > 0 ? updated[0].id || updated[0]._id : null);
        setMessages([]);
      }
    } catch (err) {
      console.error('Error deleting conversation:', err.message);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderMarkdown = (content) => {
    try {
      return { __html: marked.parse(content || '') };
    } catch (e) {
      return { __html: content };
    }
  };

  const filteredConvs = conversations.filter((c) =>
    (c.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-6rem)] gap-4">
      {/* Conversations Drawer */}
      <div className="w-72 hud-panel flex flex-col p-3 shrink-0 hidden lg:flex">
        <button
          onClick={() => handleNewConversation('')}
          className="hud-btn w-full justify-center mb-3 text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>NEW CONVERSATION</span>
        </button>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[var(--text-dim)]" />
          <input
            type="text"
            placeholder="Search history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hud-input pl-8 py-1.5 text-xs"
          />
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {filteredConvs.length === 0 ? (
            <div className="text-center py-6 text-xs text-[var(--text-dim)] font-sub">
              No conversations found.
            </div>
          ) : (
            filteredConvs.map((conv) => {
              const cId = conv.id || conv._id;
              const isActive = activeConvId === cId;
              return (
                <div
                  key={cId}
                  onClick={() => setActiveConvId(cId)}
                  className={`group flex items-center justify-between p-2.5 rounded-lg text-xs font-sub cursor-pointer transition-all ${
                    isActive
                      ? 'bg-[var(--cyan-primary)]/15 text-[var(--cyan-primary)] border border-[var(--border-cyan)] font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{conv.title || 'Untitled Chat'}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConversation(cId, e)}
                    title="Delete Conversation"
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1 rounded transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 hud-panel flex flex-col overflow-hidden relative">
        {/* Chat Top HUD Bar */}
        <div className="h-12 border-b border-[var(--border-muted)] px-4 flex items-center justify-between bg-black/30">
          <div className="flex items-center gap-2 text-xs font-hud text-[var(--cyan-primary)]">
            <Bot className="w-4 h-4" />
            <span>SESSION DIRECTIVE</span>
            <span className="text-[var(--text-dim)]">•</span>
            <span className="text-white font-sub">
              {conversations.find((c) => (c.id || c._id) === activeConvId)?.title || 'Active Session'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--text-dim)] font-sub hidden sm:inline">ENGINE:</span>
            <span className="font-mono text-[var(--cyan-primary)] text-[11px]">
              {activeProvider.toUpperCase()} / {activeModel}
            </span>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-full border border-[var(--cyan-primary)] bg-[var(--cyan-primary)]/10 flex items-center justify-center animate-pulse-glow">
                <Bot className="w-8 h-8 text-[var(--cyan-primary)]" />
              </div>
              <div>
                <h3 className="font-hud font-bold text-lg text-white">JARVIS AI DIRECTORY ACTIVE</h3>
                <p className="text-xs text-[var(--text-muted)] max-w-md mt-1">
                  Ask questions, manage agenda tasks, request web information, or store memories. I am at your service.
                </p>
              </div>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              const mId = msg.id || msg._id || index;

              return (
                <div
                  key={mId}
                  className={`flex items-start gap-3 max-w-4xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      isUser
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50'
                        : 'bg-[var(--cyan-primary)]/20 text-[var(--cyan-primary)] border border-[var(--border-cyan)]'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div className={`space-y-2 max-w-[85%] ${isUser ? 'text-right' : 'text-left'}`}>
                    <div
                      className={`p-4 rounded-xl text-sm ${
                        isUser
                          ? 'bg-gradient-to-r from-purple-950/80 to-slate-900 border border-purple-500/30 text-white shadow-lg'
                          : 'bg-slate-900/90 border border-slate-800 text-slate-200 shadow-md'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <div
                          className="markdown-body"
                          dangerouslySetInnerHTML={renderMarkdown(msg.content)}
                        />
                      )}

                      {/* Tool Calls output badge */}
                      {msg.toolCalls && msg.toolCalls.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] font-sub text-[var(--cyan-primary)] space-y-1">
                          {msg.toolCalls.map((tc, tIdx) => (
                            <div key={tIdx} className="flex items-center gap-1.5">
                              <Zap className="w-3 h-3 text-[var(--cyan-primary)]" />
                              <span>Action Executed: {tc.tool}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action icons for assistant */}
                    {!isUser && (
                      <div className="flex items-center gap-2 text-xs text-[var(--text-dim)] font-sub px-1">
                        <button
                          onClick={() => copyToClipboard(msg.content, mId)}
                          className="hover:text-[var(--cyan-primary)] flex items-center gap-1 transition-colors"
                        >
                          {copiedId === mId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === mId ? 'COPIED' : 'COPY'}</span>
                        </button>

                        <button
                          onClick={() => speakText(msg.content)}
                          className="hover:text-[var(--cyan-primary)] flex items-center gap-1 transition-colors"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>SPEAK</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Typing Indicator */}
          {isGenerating && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--cyan-primary)]/20 border border-[var(--border-cyan)] flex items-center justify-center">
                <Bot className="w-4 h-4 text-[var(--cyan-primary)] animate-pulse" />
              </div>
              <div className="px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-hud text-[var(--cyan-primary)] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--cyan-primary)] animate-ping"></span>
                <span>JARVIS IS PROCESSING QUERY...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Controls */}
        <div className="p-4 border-t border-[var(--border-muted)] bg-black/40">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 relative"
          >
            {/* Speech Recognition Mic Toggle */}
            <button
              type="button"
              onClick={() => (isListening ? stopListening() : startListening())}
              className={`p-3 rounded-xl border transition-all ${
                isListening
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500 animate-pulse shadow-[0_0_15px_#f43f5e]'
                  : 'hud-btn-ghost'
              }`}
              title={isListening ? 'Stop Speech Recognition' : 'Voice Speech-to-Text Input'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Input field */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? 'Listening to voice...' : 'Enter prompt or request JARVIS command...'}
              className="hud-input py-3 pr-24 rounded-xl text-sm"
              disabled={isGenerating}
            />

            {/* Regenerate or Send */}
            <div className="absolute right-2 flex items-center gap-1">
              {messages.length > 0 && !isGenerating && (
                <button
                  type="button"
                  onClick={handleRegenerate}
                  title="Regenerate last response"
                  className="p-2 text-slate-400 hover:text-[var(--cyan-primary)] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              <button
                type="submit"
                disabled={!input.trim() || isGenerating}
                className="hud-btn py-2 px-3 text-xs"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
