import React, { useState, useEffect } from 'react';
import {
  Cpu,
  RefreshCw,
  Zap,
  Server,
  Cloud
} from 'lucide-react';
import { useAI } from '../context/AIContext';

const ProvidersView = () => {
  const { activeProvider, activeModel, providerStatuses, fetchProviders, updateAISettings } = useAI();

  const [selectedModel, setSelectedModel] = useState(activeModel);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setSelectedModel(activeModel);
  }, [activeProvider, activeModel]);

  const handleSaveSettings = async (pName, modelName) => {
    setIsUpdating(true);
    setMessage('');

    try {
      await updateAISettings(pName, modelName);
      setMessage(`Active provider switched to ${pName}`);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const providersConfig = [
    {
      id: 'ollama',
      name: 'Ollama',
      type: 'Local runtime',
      description: 'Local open-source LLM inference running on your machine with zero API cost',
      icon: Server,
      defaultModel: 'llama3',
      setupNotes: 'Run ollama serve and ollama pull llama3 in your terminal'
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      type: 'Cloud API',
      description: 'Cloud inference powered by Gemini 1.5 Flash',
      icon: Cloud,
      defaultModel: 'gemini-1.5-flash',
      setupNotes: 'Configure GEMINI_API_KEY in server/.env'
    },
    {
      id: 'groq',
      name: 'Groq Cloud',
      type: 'Cloud LPU',
      description: 'Low-latency inference running open-source Llama 3 models',
      icon: Zap,
      defaultModel: 'llama-3.3-70b-versatile',
      setupNotes: 'Configure GROQ_API_KEY in server/.env'
    },
    {
      id: 'huggingface',
      name: 'Hugging Face',
      type: 'Inference API',
      description: 'Hosted open-source models via Hugging Face Inference API',
      icon: Cpu,
      defaultModel: 'mistralai/Mistral-7B-Instruct-v0.3',
      setupNotes: 'Configure HUGGINGFACE_API_KEY in server/.env'
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            AI providers
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            Switch between local and cloud inference backends
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProviders}
          className="btn-secondary self-start sm:self-auto"
        >
          <RefreshCw size={16} strokeWidth={1.5} />
          <span>Refresh status</span>
        </button>
      </div>

      {message && (
        <div className="surface-card px-4 py-3 text-[13px] font-mono-num text-[var(--accent)] border-[var(--accent-border)]">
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
            <section
              key={p.id}
              className={`surface-card p-6 flex flex-col justify-between gap-5 ${
                isCurrentActive ? 'border-[var(--accent-border)]' : ''
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--text-secondary)]">
                      <Icon size={18} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                        {p.name}
                      </h2>
                      <span className="text-[12px] text-[var(--text-muted)]">
                        {p.type}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[12px] font-mono-num text-[var(--text-secondary)]">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: isOnline ? 'var(--positive)' : 'var(--warning)'
                      }}
                    />
                    {isOnline ? 'online' : 'disconnected'}
                  </span>
                </div>

                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {p.description}
                </p>

                <div className="text-[12px] font-mono-num p-3 rounded-lg bg-[var(--bg-deep)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {status.message || p.setupNotes}
                </div>

                {p.id === 'ollama' && isOnline && status.models && status.models.length > 0 && (
                  <div className="space-y-1.5">
                    <label className="block text-[12px] text-[var(--text-secondary)]">
                      Installed model
                    </label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="field-input text-[13px]"
                    >
                      {status.models.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                {isCurrentActive ? (
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--accent)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                    Active engine
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveSettings(p.id, p.id === 'ollama' ? selectedModel : p.defaultModel)
                    }
                    disabled={isUpdating}
                    className="btn-primary"
                  >
                    Use {p.name}
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default ProvidersView;
