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
  Terminal,
  MessageSquare,
  Search
} from 'lucide-react';
import { marked } from 'marked';
import { useAI } from '../context/AIContext';
import { api } from '../services/api';

const ChatView = ({ initialPrompt }) => {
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
      const data = await api.createConversation('New conversation');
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
        content: `**Error**: ${err.message}`,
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

  const activeTitle =
    conversations.find((c) => (c.id || c._id) === activeConvId)?.title ||
    'New conversation';

  return (
    <div className="flex flex-1 min-h-0 gap-4 max-w-[1440px] w-full mx-auto">
      {/* Conversations Drawer */}
      <aside className="w-64 surface-card hidden lg:flex flex-col p-3 shrink-0 min-h-0">
        <button
          type="button"
          onClick={() => handleNewConversation('')}
          className="btn-primary w-full mb-3"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>New conversation</span>
        </button>

        <div className="relative mb-3">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="field-input pl-9 py-1.5 text-[13px]"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {filteredConvs.length === 0 ? (
            <div className="py-8 text-center text-[12px] text-[var(--text-muted)]">
              No conversations
            </div>
          ) : (
            filteredConvs.map((conv) => {
              const cId = conv.id || conv._id;
              const isActive = activeConvId === cId;
              return (
                <div
                  key={cId}
                  onClick={() => setActiveConvId(cId)}
                  className={`group h-9 px-3 rounded-lg flex items-center justify-between text-[13px] cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] font-medium border border-[var(--border-subtle)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]/60 hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <MessageSquare
                      size={16}
                      strokeWidth={1.5}
                      className={`shrink-0 ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <span className="truncate">{conv.title || 'Untitled'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteConversation(cId, e)}
                    title="Delete conversation"
                    className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--negative)] p-1 rounded transition-opacity"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Chat Pane */}
      <section className="flex-1 min-w-0 min-h-0 surface-card flex flex-col overflow-hidden">
        {/* Header Bar */}
        <div className="h-12 shrink-0 border-b border-[var(--border-subtle)] px-4 flex items-center justify-between gap-3 bg-[var(--bg-deep)]/50">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-[14px] font-medium text-[var(--text-primary)] truncate">
              {activeTitle}
            </span>

            {conversations.length > 0 && (
              <select
                aria-label="Switch conversation"
                value={activeConvId || ''}
                onChange={(e) => setActiveConvId(e.target.value)}
                className="lg:hidden field-input py-1 px-2 text-[12px] w-40"
              >
                {conversations.map((c) => (
                  <option key={c.id || c._id} value={c.id || c._id}>
                    {c.title || 'Untitled'}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNewConversation('')}
              className="lg:hidden btn-secondary h-8 px-2.5 text-[12px]"
            >
              <Plus size={14} strokeWidth={1.5} />
              <span>New</span>
            </button>
            <span className="text-[12px] font-mono-num text-[var(--text-secondary)]">
              {activeProvider} · {activeModel}
            </span>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)]">
                <Bot size={18} strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                  Start a conversation
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-md">
                  Ask a question, create tasks or notes, set reminders, or save facts to memory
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
                  className={`flex items-start gap-3 max-w-3xl ${
                    isUser ? 'ml-auto flex-row-reverse' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--text-secondary)]">
                    {isUser ? (
                      <User size={16} strokeWidth={1.5} />
                    ) : (
                      <Bot size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
                    )}
                  </div>

                  <div className={`space-y-1.5 max-w-[85%] min-w-0 ${isUser ? 'text-right' : 'text-left'}`}>
                    <div
                      className={`px-4 py-3 rounded-xl text-[14px] ${
                        isUser
                          ? 'bg-[var(--bg-raised)] border border-[var(--border-strong)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-deep)]/60 border border-[var(--border-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap text-left">{msg.content}</p>
                      ) : (
                        <div
                          className="markdown-body"
                          dangerouslySetInnerHTML={renderMarkdown(msg.content)}
                        />
                      )}

                      {msg.toolCalls && msg.toolCalls.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-[var(--border-subtle)] text-[12px] font-mono-num text-[var(--text-secondary)] space-y-1">
                          {msg.toolCalls.map((tc, tIdx) => (
                            <div key={tIdx} className="flex items-center gap-2">
                              <Terminal size={14} strokeWidth={1.5} className="text-[var(--accent)]" />
                              <span>Tool: {tc.tool}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {!isUser && (
                      <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] px-1">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(msg.content, mId)}
                          className="btn-ghost h-7 px-2 text-[12px]"
                        >
                          {copiedId === mId ? (
                            <Check size={14} strokeWidth={1.5} className="text-[var(--positive)]" />
                          ) : (
                            <Copy size={14} strokeWidth={1.5} />
                          )}
                          <span>{copiedId === mId ? 'Copied' : 'Copy'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => speakText(msg.content)}
                          className="btn-ghost h-7 px-2 text-[12px]"
                        >
                          <Volume2 size={14} strokeWidth={1.5} />
                          <span>Speak</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isGenerating && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent)]">
                <Bot size={16} strokeWidth={1.5} />
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-deep)] border border-[var(--border-subtle)] text-[13px] font-mono-num text-[var(--text-secondary)] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                <span>Generating response</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-deep)]/50 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => (isListening ? stopListening() : startListening())}
              className={`h-10 w-10 shrink-0 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isListening
                  ? 'bg-[#2a1518] text-[var(--negative)] border-[var(--negative)]/50'
                  : 'bg-[var(--bg-raised)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
              title={isListening ? 'Stop voice input' : 'Voice input'}
            >
              {isListening ? (
                <MicOff size={16} strokeWidth={1.5} />
              ) : (
                <Mic size={16} strokeWidth={1.5} />
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? 'Listening' : 'Message JARVIS'}
              className="field-input h-10 flex-1"
              disabled={isGenerating}
            />

            {messages.length > 0 && !isGenerating && (
              <button
                type="button"
                onClick={handleRegenerate}
                title="Regenerate response"
                className="btn-secondary h-10 w-10 px-0 shrink-0"
              >
                <RotateCcw size={16} strokeWidth={1.5} />
              </button>
            )}

            <button
              type="submit"
              disabled={!input.trim() || isGenerating}
              className="btn-primary h-10 px-4 shrink-0"
            >
              <Send size={16} strokeWidth={1.5} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default ChatView;
