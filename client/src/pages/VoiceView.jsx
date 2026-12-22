import React, { useState } from 'react';
import { Mic, MicOff, Radio, Sliders, Play } from 'lucide-react';
import { useAI } from '../context/AIContext';
import { api } from '../services/api';

const VoiceView = () => {
  const {
    activeProvider,
    activeModel,
    isListening,
    isSpeaking,
    wakeWordActive,
    transcript,
    voiceRate,
    setVoiceRate,
    selectedVoice,
    setSelectedVoice,
    availableVoices,
    speakText,
    startListening,
    stopListening,
    toggleWakeWord
  } = useAI();

  const [responseLog, setResponseLog] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleVoiceCommand = async (commandText) => {
    if (!commandText || isProcessing) return;

    setIsProcessing(true);
    setResponseLog('Processing speech query...');

    try {
      const data = await api.sendMessage({
        content: commandText,
        isVoice: true,
        providerPreference: activeProvider,
        modelPreference: activeModel
      });

      const reply = data.assistantMessage?.content || 'Voice action processed';
      setResponseLog(reply);
      speakText(reply);
    } catch (err) {
      setResponseLog(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            Voice terminal
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            Speak naturally to create tasks, set reminders, or query JARVIS
          </p>
        </div>
        <span className="text-[12px] font-mono-num text-[var(--text-muted)]">
          {activeProvider} · {activeModel}
        </span>
      </div>

      {/* Central Acoustic Terminal */}
      <section className="surface-card p-6 flex flex-col items-center justify-between gap-6">
        {/* Status bar */}
        <div className="w-full flex items-center justify-between text-[12px] font-mono-num">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isListening ? 'animate-ping' : ''
              }`}
              style={{
                backgroundColor: isListening
                  ? 'var(--negative)'
                  : isSpeaking
                  ? 'var(--accent)'
                  : 'var(--positive)'
              }}
            />
            <span>
              {isListening
                ? 'Listening'
                : isSpeaking
                ? 'Speaking'
                : 'Standby'}
            </span>
          </div>

          <span className="text-[var(--text-muted)]">
            Web Speech API
          </span>
        </div>

        {/* Tactile Instrument Control */}
        <div className="relative w-36 h-36 flex items-center justify-center">
          <div
            className={`absolute inset-0 rounded-full border border-dashed transition-colors ${
              isListening
                ? 'border-[var(--negative)] animate-spin'
                : isSpeaking
                ? 'border-[var(--accent)] animate-spin'
                : 'border-[var(--border-strong)]'
            }`}
            style={{ animationDuration: '12s' }}
          />
          <div
            className={`absolute inset-3 rounded-full border ${
              isListening
                ? 'border-[var(--negative)]/40'
                : isSpeaking
                ? 'border-[var(--accent)]/40'
                : 'border-[var(--border-subtle)]'
            }`}
          />

          <button
            type="button"
            onClick={() => {
              if (isListening) {
                stopListening();
              } else {
                startListening(handleVoiceCommand);
              }
            }}
            className={`relative w-24 h-24 rounded-full border flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              isListening
                ? 'bg-[#2a1518] border-[var(--negative)] text-[#f5a3a6]'
                : isSpeaking
                ? 'bg-[var(--accent-muted)] border-[var(--accent-border)] text-[var(--accent)]'
                : 'bg-[var(--bg-raised)] border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent-border)]'
            }`}
          >
            {isListening ? (
              <MicOff size={20} strokeWidth={1.5} />
            ) : (
              <Mic size={20} strokeWidth={1.5} />
            )}
            <span className="text-[11px] font-medium">
              {isListening ? 'Stop' : isSpeaking ? 'Speaking' : 'Tap to talk'}
            </span>
          </button>
        </div>

        {/* Acoustic Level Bars */}
        <div className="flex items-center justify-center gap-1.5 h-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((bar) => (
            <div
              key={bar}
              className="w-1 rounded-full transition-transform duration-150"
              style={{
                height: '20px',
                backgroundColor:
                  isListening || isSpeaking
                    ? 'var(--accent)'
                    : 'var(--border-strong)',
                transform:
                  isListening || isSpeaking
                    ? `scaleY(${0.35 + ((bar * 3) % 7) * 0.1})`
                    : 'scaleY(0.25)'
              }}
            />
          ))}
        </div>

        {/* Fixed-height Transcript / Response Readout */}
        <div className="w-full max-w-2xl surface-row p-4 min-h-20 flex flex-col justify-center text-center">
          {transcript ? (
            <div className="space-y-1">
              <div className="text-[12px] font-mono-num text-[var(--accent)]">
                Live transcript
              </div>
              <p className="text-[14px] text-[var(--text-primary)] truncate px-2">
                {transcript}
              </p>
            </div>
          ) : responseLog ? (
            <div className="space-y-1 overflow-y-auto max-h-20 px-2">
              <div className="text-[12px] font-mono-num text-[var(--text-muted)]">
                Response
              </div>
              <p className="text-[13px] text-[var(--text-primary)] leading-relaxed">
                {responseLog}
              </p>
            </div>
          ) : (
            <p className="text-[13px] text-[var(--text-muted)]">
              Press the microphone button or say &ldquo;Hey JARVIS&rdquo;
            </p>
          )}
        </div>
      </section>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wake Word */}
        <section className="surface-card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
                Hands-free wake word
              </h2>
              <Radio size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            </div>
            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Listen continuously in the background for &ldquo;Hey JARVIS&rdquo; to trigger voice input
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleWakeWord(() => startListening(handleVoiceCommand))}
            className={`w-full h-9 px-4 rounded-lg border text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              wakeWordActive
                ? 'bg-[var(--accent-muted)] border-[var(--accent-border)] text-[var(--accent)]'
                : 'btn-secondary'
            }`}
          >
            <Radio size={16} strokeWidth={1.5} />
            <span>
              {wakeWordActive ? 'Wake word active' : 'Enable wake word'}
            </span>
          </button>
        </section>

        {/* Speech Synthesis Settings */}
        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
                Speech output
              </h2>
            </div>

            <button
              type="button"
              onClick={() => speakText('JARVIS speech output is ready.')}
              className="btn-secondary h-8 px-3 text-[12px]"
            >
              <Play size={14} strokeWidth={1.5} />
              <span>Test voice</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] text-[var(--text-secondary)]">
              Synthesizer voice
            </label>
            <select
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const v = availableVoices.find((x) => x.name === e.target.value);
                if (v) setSelectedVoice(v);
              }}
              className="field-input text-[13px]"
            >
              {availableVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[12px] text-[var(--text-secondary)]">
              <span>Speed</span>
              <span className="font-mono-num">{voiceRate}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.8"
              step="0.1"
              value={voiceRate}
              onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default VoiceView;
