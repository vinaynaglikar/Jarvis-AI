import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Radio,
  Sparkles,
  Zap,
  Sliders,
  Play,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';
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
    voicePitch,
    setVoicePitch,
    selectedVoice,
    setSelectedVoice,
    availableVoices,
    speakText,
    stopSpeaking,
    startListening,
    stopListening,
    toggleWakeWord
  } = useAI();

  const [responseLog, setResponseLog] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Process voice transcript when speech recognition finishes
  const handleVoiceCommand = async (commandText) => {
    if (!commandText || isProcessing) return;

    setIsProcessing(true);
    setResponseLog('JARVIS analyzing speech query...');

    try {
      const data = await api.sendMessage({
        content: commandText,
        isVoice: true,
        providerPreference: activeProvider,
        modelPreference: activeModel
      });

      const reply = data.assistantMessage?.content || 'Voice action processed.';
      setResponseLog(reply);
      speakText(reply);
    } catch (err) {
      setResponseLog(`Speech processing error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--cyan-primary)]/10 border border-[var(--border-cyan)] text-[var(--cyan-primary)] font-hud text-xs tracking-widest uppercase">
          <Radio className="w-3.5 h-3.5 animate-pulse text-[var(--cyan-primary)]" />
          <span>HOLOGRAPHIC VOICE TERMINAL</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-hud font-extrabold text-white tracking-wide">
          JARVIS VOICE ASSISTANT
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-lg mx-auto font-sub">
          Interactive speech command center. Talk naturally to create tasks, set reminders, take notes, or ask questions.
        </p>
      </div>

      {/* Holographic Arc Reactor Display Panel */}
      <div className="hud-panel p-6 sm:p-8 flex flex-col items-center justify-between relative overflow-hidden bg-gradient-to-b from-slate-900/90 via-slate-950 to-black border-[var(--border-cyan)] h-[440px] shadow-[0_0_30px_rgba(0,0,0,0.8)]">
        {/* Background ambient glow */}
        <div className={`absolute w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
          isSpeaking
            ? 'bg-purple-500/25 scale-110'
            : isListening
            ? 'bg-[var(--cyan-primary)]/25 scale-110'
            : 'bg-[var(--cyan-primary)]/5 scale-90'
        }`}></div>

        {/* Top Status Badge */}
        <div className="w-full flex items-center justify-between text-xs font-hud z-10">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${
              isListening ? 'bg-rose-400 animate-ping' : isSpeaking ? 'bg-purple-400 animate-pulse' : 'bg-emerald-400'
            }`}></span>
            <span className="text-white tracking-wider">
              {isListening ? 'SPEECH RECOGNITION ACTIVE' : isSpeaking ? 'SYNTHESIZING SPEECH' : 'VOICE HUD STANDBY'}
            </span>
          </div>

          <div className="text-[var(--text-dim)] font-mono">
            {activeProvider.toUpperCase()} / {activeModel}
          </div>
        </div>

        {/* Central Arc Reactor Button */}
        <div className="relative flex items-center justify-center my-4 shrink-0">
          {/* Rotating Rings */}
          <div className={`w-44 h-44 rounded-full border-2 border-dashed transition-all duration-1000 ${
            isSpeaking ? 'border-purple-500 animate-spin' : isListening ? 'border-[var(--cyan-primary)] animate-spin' : 'border-slate-800'
          }`}></div>
          <div className={`absolute w-32 h-32 rounded-full border border-cyan-500/30 ${isListening ? 'animate-ping' : ''}`}></div>

          {/* Central Push-to-Talk Arc */}
          <button
            onClick={() => {
              if (isListening) {
                stopListening();
              } else {
                startListening(handleVoiceCommand);
              }
            }}
            className={`absolute w-28 h-28 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-300 ${
              isListening
                ? 'border-rose-400 bg-rose-500/20 text-rose-300 shadow-[0_0_35px_#f43f5e] scale-105'
                : isSpeaking
                ? 'border-purple-400 bg-purple-500/20 text-purple-300 shadow-[0_0_35px_#8a2be2]'
                : 'border-[var(--cyan-primary)] bg-black/80 text-[var(--cyan-primary)] shadow-[0_0_20px_var(--cyan-glow)] hover:scale-105'
            }`}
          >
            {isListening ? (
              <MicOff className="w-9 h-9 text-rose-300 animate-bounce" />
            ) : (
              <Mic className="w-9 h-9 text-[var(--cyan-primary)]" />
            )}
            <span className="text-[10px] font-hud uppercase tracking-wider mt-1 font-bold">
              {isListening ? 'STOP' : isSpeaking ? 'SPEAKING' : 'TAP TO TALK'}
            </span>
          </button>
        </div>

        {/* Audio Wave Visualizer Bars */}
        <div className="flex items-center justify-center gap-1.5 h-8 my-1 z-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((bar) => (
            <div
              key={bar}
              className="w-1 bg-[var(--cyan-primary)] rounded-full transition-transform duration-200"
              style={{
                height: '24px',
                transform: isListening || isSpeaking ? `scaleY(${0.3 + ((bar * 3) % 7) * 0.12})` : 'scaleY(0.2)',
                opacity: isListening || isSpeaking ? 0.9 : 0.25
              }}
            ></div>
          ))}
        </div>

        {/* Fixed Height Speech Transcript Box (Prevents Up-and-Down Layout Shifts) */}
        <div className="w-full max-w-2xl z-10">
          <div className="hud-panel bg-black/70 border-slate-800 p-4 rounded-xl h-24 flex flex-col justify-center text-center overflow-hidden">
            {transcript ? (
              <div className="space-y-1">
                <span className="text-[10px] font-hud text-[var(--cyan-primary)] uppercase tracking-widest block">
                  LIVE USER SPEECH
                </span>
                <p className="text-sm font-sub font-semibold text-white italic truncate px-2">
                  "{transcript}"
                </p>
              </div>
            ) : responseLog ? (
              <div className="space-y-1 overflow-y-auto max-h-16 px-2">
                <span className="text-[10px] font-hud text-purple-400 uppercase tracking-widest block">
                  JARVIS RESPONSE
                </span>
                <p className="text-xs font-sub text-slate-200 leading-relaxed">
                  {responseLog}
                </p>
              </div>
            ) : (
              <p className="text-xs font-sub text-[var(--text-dim)]">
                Press the Arc Reactor button above or say <strong className="text-[var(--cyan-primary)]">"Hey JARVIS"</strong> to give a command.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Voice Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wake Word Activation */}
        <div className="hud-panel p-5 space-y-4">
          <h3 className="font-hud font-bold text-sm text-white flex items-center justify-between">
            <span>HANDS-FREE WAKE WORD</span>
            <Sparkles className="w-4 h-4 text-[var(--cyan-primary)]" />
          </h3>
          <p className="text-xs text-[var(--text-muted)] font-sub leading-relaxed">
            Enable continuous background listener. Say <strong className="text-[var(--cyan-primary)]">"Hey JARVIS"</strong> anytime to trigger automatic voice recognition.
          </p>

          <button
            onClick={() => toggleWakeWord(() => startListening(handleVoiceCommand))}
            className={`w-full hud-btn justify-center text-xs py-2.5 ${
              wakeWordActive ? 'hud-panel-cyan bg-cyan-950/40 text-cyan-300' : 'hud-btn-ghost'
            }`}
          >
            <Radio className={`w-4 h-4 ${wakeWordActive ? 'animate-pulse text-[var(--cyan-primary)]' : ''}`} />
            <span>{wakeWordActive ? 'WAKE WORD ACTIVE: LISTENING FOR "HEY JARVIS"' : 'ENABLE "HEY JARVIS" WAKE WORD'}</span>
          </button>
        </div>

        {/* Speech Parameters Tuning */}
        <div className="hud-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-hud font-bold text-sm text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              <span>SPEECH SYNTHESIS SETTINGS</span>
            </h3>

            <button
              onClick={() => speakText("JARVIS speech synthesis test online and operational.")}
              className="hud-btn-ghost px-2.5 py-1 text-[11px] flex items-center gap-1"
            >
              <Play className="w-3 h-3 text-[var(--cyan-primary)]" />
              <span>TEST VOICE</span>
            </button>
          </div>

          {/* Voice Select */}
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)] font-sub">Select Synthesizer Voice</label>
            <select
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const v = availableVoices.find((x) => x.name === e.target.value);
                if (v) setSelectedVoice(v);
              }}
              className="hud-input py-1.5 text-xs bg-slate-900"
            >
              {availableVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Speech Rate */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-sub text-[var(--text-muted)]">
              <span>Speech Speed: {voiceRate}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.8"
              step="0.1"
              value={voiceRate}
              onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
              className="w-full accent-[var(--cyan-primary)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceView;
