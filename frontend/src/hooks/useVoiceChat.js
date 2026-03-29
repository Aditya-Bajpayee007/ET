import { useState, useCallback } from 'react';
import { BackendSpeechService } from '../services/speechService';
import { DEFAULT_LANGUAGE } from '../constants/languages';

// Voice states
export const VOICE_STATES = {
  IDLE: 'idle',
  LISTENING: 'listening',
  PROCESSING: 'processing',
  SPEAKING: 'speaking',
  ERROR: 'error'
};

export const useVoiceChat = () => {
  const [voiceState, setVoiceState] = useState(VOICE_STATES.IDLE);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [error, setError] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(DEFAULT_LANGUAGE);

  // Start voice conversation mode
  const startVoiceMode = useCallback(() => {
    setIsVoiceMode(true);
    setError(null);
    setVoiceState(VOICE_STATES.IDLE);
  }, []);

  // Stop voice conversation mode
  const stopVoiceMode = useCallback(() => {
    setIsVoiceMode(false);
    setVoiceState(VOICE_STATES.IDLE);
    setError(null);
    setTranscript('');
  }, []);

  // Start listening for voice input
  const startListening = useCallback(async () => {
    if (voiceState !== VOICE_STATES.IDLE) {
      console.log('⚠️ Cannot start listening - current state:', voiceState);
      return;
    }

    try {
      setVoiceState(VOICE_STATES.LISTENING);
      setError(null);
      setTranscript('');
      
      console.log(`🎤 Starting speech recognition in ${selectedLanguage}...`);
      console.log('🔍 Checking microphone permissions...');
      
      // Use BackendSpeechService with selected language
      const result = await BackendSpeechService.transcribeAudio(selectedLanguage);
      
      console.log(`✅ Transcription completed: "${result}"`);
      
      if (result && result.trim()) {
        setTranscript(result);
        setVoiceState(VOICE_STATES.IDLE);
      } else {
        console.warn('⚠️ Empty transcript received');
        setError('No speech detected. Please try speaking closer to the microphone.');
        setVoiceState(VOICE_STATES.ERROR);
      }
      
    } catch (error) {
      console.error('❌ Failed to start listening:', error);
      setError(error.message);
      setVoiceState(VOICE_STATES.ERROR);
    }
  }, [voiceState, selectedLanguage]);

  // Stop listening (for WebKit, this is handled automatically)
  const stopListening = useCallback(async () => {
    if (voiceState !== VOICE_STATES.LISTENING) {
      return null;
    }

    try {
      // For WebKit Speech API, stopping is automatic when silence is detected
      // or when the internal timeout occurs
      console.log('⏹️ Speech recognition will stop automatically');
      
    } catch (error) {
      console.error('Failed to stop listening:', error);
      setError(error.message);
      setVoiceState(VOICE_STATES.ERROR);
    }
  }, [voiceState]);

  // Speak the assistant's response
  const speakResponse = useCallback(async (text) => {
    if (!text || voiceState === VOICE_STATES.SPEAKING) {
      return;
    }

    try {
      setVoiceState(VOICE_STATES.SPEAKING);
      setError(null);
      
      console.log('🔊 Generating speech with ElevenLabs...');
      
      // Use BackendSpeechService for TTS
      const audioBuffer = await BackendSpeechService.synthesizeSpeech(text);
      
      // Play audio with Web Audio API
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const audioData = await audioContext.decodeAudioData(audioBuffer.slice(0));
      const source = audioContext.createBufferSource();
      source.buffer = audioData;
      
      // Set playback rate for faster speech and volume boost
      source.playbackRate.setValueAtTime(1.15, audioContext.currentTime);
      const gainNode = audioContext.createGain();
      gainNode.gain.setValueAtTime(3.0, audioContext.currentTime);
      
      source.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      await new Promise((resolve, reject) => {
        source.onended = () => {
          setVoiceState(VOICE_STATES.IDLE);
          resolve();
        };
        source.onerror = reject;
        source.start(0);
      });
      
    } catch (error) {
      console.error('Failed to speak response:', error);
      setError(`Speech synthesis failed: ${error.message}`);
      setVoiceState(VOICE_STATES.ERROR);
    }
  }, [voiceState]);

  // Stop current speech (simplified for WebKit)
  const stopSpeaking = useCallback(() => {
    if (voiceState === VOICE_STATES.SPEAKING) {
      setVoiceState(VOICE_STATES.IDLE);
    }
  }, [voiceState]);

  // Change language for speech recognition
  const changeLanguage = useCallback((languageCode) => {
    console.log(`🌐 Changed speech language to: ${languageCode}`);
    setSelectedLanguage(languageCode);
    
    // Clear any previous errors when changing language
    if (error) {
      setError(null);
      setVoiceState(VOICE_STATES.IDLE);
    }
  }, [error]);

  // Check if microphone permission is available
  const checkMicrophonePermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      return false;
    }
  }, []);

  // Clear any errors
  const clearError = useCallback(() => {
    setError(null);
    if (voiceState === VOICE_STATES.ERROR) {
      setVoiceState(VOICE_STATES.IDLE);
    }
  }, [voiceState]);

  return {
    // State
    voiceState,
    isVoiceMode,
    error,
    transcript,
    selectedLanguage,
    
    // Actions
    startVoiceMode,
    stopVoiceMode,
    startListening,
    stopListening,
    speakResponse,
    stopSpeaking,
    checkMicrophonePermission,
    clearError,
    changeLanguage,
    
    // Computed properties
    isListening: voiceState === VOICE_STATES.LISTENING,
    isProcessing: voiceState === VOICE_STATES.PROCESSING,
    isSpeaking: voiceState === VOICE_STATES.SPEAKING,
    isIdle: voiceState === VOICE_STATES.IDLE,
    hasError: voiceState === VOICE_STATES.ERROR
  };
};
