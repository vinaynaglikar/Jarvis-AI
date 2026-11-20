import React, { useState, useEffect } from 'react';
import {
  Cpu,
  CheckCircle,
  XCircle,
  RefreshCw,
  Zap,
  Server,
  Cloud,
  Shield,
  ExternalLink
} from 'lucide-react';
import { useAI } from '../context/AIContext';
import { api } from '../services/api';

const ProvidersView = () => {
  const { activeProvider, activeModel, providerStatuses, fetchProviders, updateAISettings } = useAI();

  const [selectedProvider, setSelectedProvider] = useState(activeProvider);
  const [selectedModel, setSelectedModel] = useState(activeModel);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setSelectedProvider(activeProvider);
    setSelectedModel(activeModel);
  }, [activeProvider, activeModel]);

  const handleSaveSettings = async (pName, modelName) => {
    setIsUpdating(true);
    setMessage('');

    try {
      await updateAISettings(pName, modelName);
      setMessage(`AI Provider updated to ${pName.toUpperCase()}`);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const providersConfig = [
    {
      id: 'ollama',
      name: 'Ollama (Local AI)',
      type: 'Zero-Cost Local',
      description: 'Primary zero-cost AI provider running locally on your hardware. Works 100% offline.',
      icon: Server,
      defaultModel: 'llama3',
      setupNotes: 'Run `ollama serve` and `ollama pull llama3` in your command line.'
    },
    {
      id: 'gemini',
      name: 'Google Gemini AI',
      type: 'Free Cloud Tier',
      description: 'High-speed cloud AI engine using Google Gemini 1.5 Flash.',
      icon: Cloud,
      defaultModel: 'gemini-1.5-flash',
      setupNotes: 'Configure GEMINI_API_KEY in server/.env file.'
    },
    {
      id: 'groq',
      name: 'Groq Cloud Llama3',
      type: 'Ultra-Fast Free Cloud',
      description: 'Extremely fast inference using Groq LPUs running open-source Llama 3 models.',
      icon: Zap,
      defaultModel: 'llama-3.3-70b-versatile',
      setupNotes: 'Configure GROQ_API_KEY in server/.env file.'
    },
    {
      id: 'huggingface',
      name: 'Hugging Face Inference API',
      type: 'Free Cloud Tier',
      description: 'Access thousands of open-source LLM models hosted on Hugging Face.',
      icon: Cpu,
      defaultModel: 'mistralai/Mistral-7B-Instruct-v0.3',
      setupNotes: 'Configure HUGGINGFACE_API_KEY in server/.env file.'
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-white flex items-center gap-3">
            <Cpu className="w-7 h-7 text-[var(--cyan-primary)]" />
            <span>AI PROVIDER MANAGEMENT</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            JARVIS uses an abstraction layer allowing instant switching between local & cloud AI models.
          </p>
        </div>

        <button
          onClick={fetchProviders}
          className="hud-btn-ghost text-xs py-2 px-3 flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>PING & REFRESH</span>
        </button>
      </div>

      {/* Notification banner */}
      {message && (
        <div className="hud-panel p-3 text-xs font-hud text-[var(--cyan-primary)] border-[var(--border-cyan)] bg-[var(--cyan-primary)]/10">
          {message}
        </div>
      )}

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {providersConfig.map((p) => {
          const status = providerStatuses[p.id] || {};
          const isOnline = status.available ?? false;
          const isCurrentActive = activeProvider === p.id;
          const Icon = p.icon;

          return (
            <div
              key={p.id}
              className={`hud-panel p-6 space-y-4 border transition-all ${
                isCurrentActive
                  ? 'hud-panel-cyan bg-slate-900/90'
                  : 'bg-black/40 hover:border-slate-700'
              }`}
            >
              {/* Header card info */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isOnline
                        ? 'bg-[var(--cyan-primary)]/20 text-[var(--cyan-primary)] border border-[var(--border-cyan)]'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <h3 className="font-hud font-bold text-base text-white">{p.name}</h3>
                    <span className="text-[11px] font-sub text-[var(--text-dim)]">{p.type}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono font-bold">
                  {isOnline ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> ONLINE
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> DISCONNECTED
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {p.description}
              </p>

              {/* Message / setup note */}
              <div className="text-[11px] p-2.5 rounded bg-black/60 border border-slate-800 space-y-1">
                <p className="font-sub font-semibold text-slate-300">{status.message || p.setupNotes}</p>
              </div>

              {/* Local models list for Ollama */}
              {p.id === 'ollama' && isOnline && status.models && status.models.length > 0 && (
                <div className="space-y-1">
                  <label className="text-xs font-sub text-[var(--text-muted)]">Installed Local Model:</label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="hud-input text-xs bg-slate-900 py-1.5"
                  >
                    {status.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Action button */}
              <div className="pt-2 flex justify-between items-center">
                {isCurrentActive ? (
                  <span className="text-xs font-hud text-[var(--cyan-primary)] flex items-center gap-1">
                    <Zap className="w-4 h-4 text-[var(--cyan-primary)] animate-pulse" />
                    <span>ACTIVE SYSTEM ENGINE</span>
                  </span>
                ) : (
                  <button
                    onClick={() => handleSaveSettings(p.id, p.id === 'ollama' ? selectedModel : p.defaultModel)}
                    disabled={isUpdating}
                    className="hud-btn text-xs py-1.5 px-4"
                  >
                    SELECT {p.id.toUpperCase()}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProvidersView;
