import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { api } from '../services/api';

const AIContext = createContext();

export const AIProvider = ({ children }) => {
  const [activeProvider, setActiveProvider] = useState('ollama');
  const [providerStatuses, setProviderStatuses] = useState({});
  const [activeModel, setActiveModel] = useState('llama3');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wakeWordActive, setWakeWordActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  // Voice settings
  const [voiceRate, setVoiceRate] = useState(1);
  const [voicePitch, setVoicePitch] = useState(1);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [autoSpeak, setAutoSpeak] = useState(false);

  const recognitionRef = useRef(null);
  const wakeWordRecognitionRef = useRef(null);

  useEffect(() => {
    fetchProviders();
    initSpeechSynthesis();
  }, []);

  const fetchProviders = async () => {
    try {
      const data = await api.getAIProviders();
      setActiveProvider(data.currentProvider || 'ollama');
      setProviderStatuses(data.providers || {});
    } catch (err) {
      console.warn('Failed to fetch AI provider status:', err.message);
    }
  };

  const updateAISettings = async (newProvider, model) => {
    try {
      const data = await api.updateAISettings({ provider: newProvider, ollamaModel: model });
      setActiveProvider(newProvider);
      if (model) setActiveModel(model);
      await fetchProviders();
      return data;
    } catch (err) {
      console.error('Failed to update AI settings:', err.message);
      throw err;
    }
  };

  // Web Speech API Text-to-Speech
  const initSpeechSynthesis = () => {
    if ('speechSynthesis' in window) {
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
        if (voices.length > 0 && !selectedVoice) {
          // Default to a clear English voice if available
          const defaultV = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha'))) || voices[0];
          setSelectedVoice(defaultV);
        }
      };

      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop ongoing speech

    // Strip markdown formatting for cleaner speech output
    const cleanText = text.replace(/[*#_`~>\[\]()]/g, '').replace(/TOOL_CALL:.*$/s, '').trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = voiceRate;
    utterance.pitch = voicePitch;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Speech Recognition (Speech-to-Text)
  const startListening = (onResultCallback) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
    };

    recognition.onresult = (event) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
      if (event.results[0].isFinal && onResultCallback) {
        onResultCallback(currentTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Wake Word Listener ("Hey JARVIS")
  const toggleWakeWord = (onWakeDetected) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (wakeWordActive) {
      if (wakeWordRecognitionRef.current) {
        wakeWordRecognitionRef.current.stop();
      }
      setWakeWordActive(false);
      return;
    }

    const wakeRec = new SpeechRecognition();
    wakeRec.continuous = true;
    wakeRec.interimResults = true;
    wakeRec.lang = 'en-US';

    wakeRec.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript.toLowerCase();
        if (text.includes('jarvis') || text.includes('hey jarvis')) {
          console.log('Wake word "Hey JARVIS" detected!');
          speakText('Yes, Commander? I am listening.');
          if (onWakeDetected) onWakeDetected();
          break;
        }
      }
    };

    wakeRec.onend = () => {
      if (wakeWordActive) wakeRec.start(); // auto restart loop
    };

    wakeWordRecognitionRef.current = wakeRec;
    wakeRec.start();
    setWakeWordActive(true);
  };

  return (
    <AIContext.Provider
      value={{
        activeProvider,
        activeModel,
        providerStatuses,
        fetchProviders,
        updateAISettings,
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
        autoSpeak,
        setAutoSpeak,
        speakText,
        stopSpeaking,
        startListening,
        stopListening,
        toggleWakeWord
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => useContext(AIContext);
