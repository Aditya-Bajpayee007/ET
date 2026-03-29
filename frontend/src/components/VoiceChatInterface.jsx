import React from 'react';
import { VOICE_STATES } from '../hooks/useVoiceChat';
import LanguageSelector from './LanguageSelector';
import { getLanguageByCode } from '../constants/languages';

const VoiceChatInterface = ({
  voiceState,
  isVoiceMode,
  error,
  transcript,
  selectedLanguage,
  onStartVoiceMode,
  onStopVoiceMode,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  onClearError,
  onSpeakTest,
  onLanguageChange
}) => {
  const getStateIcon = () => {
    switch (voiceState) {
      case VOICE_STATES.LISTENING:
        return (
          <div className="relative">
            <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
              <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
              <path d="M12 18v4" />
              <path d="M8 22h8" />
            </svg>
            <div className="absolute -inset-1 rounded-full border-2 border-red-500 animate-pulse"></div>
          </div>
        );
      
      case VOICE_STATES.PROCESSING:
        return (
          <svg className="w-8 h-8 text-yellow-500 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      
      case VOICE_STATES.SPEAKING:
        return (
          <div className="relative">
            <svg className="w-8 h-8 text-green-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
            <div className="absolute -inset-1 rounded-full border-2 border-green-500">
              <div className="w-full h-full rounded-full border-t-2 border-green-500 animate-spin"></div>
            </div>
          </div>
        );
      
      case VOICE_STATES.ERROR:
        return (
          <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        );
      
      default:
        return (
          <svg className="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
            <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
            <path d="M12 18v4" />
            <path d="M8 22h8" />
          </svg>
        );
    }
  };

  const getStateText = () => {
    switch (voiceState) {
      case VOICE_STATES.LISTENING:
        return "Listening... Speak now";
      case VOICE_STATES.PROCESSING:
        return "Processing your message...";
      case VOICE_STATES.SPEAKING:
        return "Speaking...";
      case VOICE_STATES.ERROR:
        return "Error occurred";
      default:
        return "Ready to listen";
    }
  };

  const getStateColor = () => {
    switch (voiceState) {
      case VOICE_STATES.LISTENING:
        return "bg-red-50 border-red-200 text-red-700";
      case VOICE_STATES.PROCESSING:
        return "bg-yellow-50 border-yellow-200 text-yellow-700";
      case VOICE_STATES.SPEAKING:
        return "bg-green-50 border-green-200 text-green-700";
      case VOICE_STATES.ERROR:
        return "bg-red-50 border-red-200 text-red-700";
      default:
        return "bg-blue-50 border-blue-200 text-blue-700";
    }
  };

  if (!isVoiceMode) {
    return (
      <div className="flex items-center justify-center p-4">
        <button
          onClick={onStartVoiceMode}
          className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
            <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
            <path d="M12 18v4" />
            <path d="M8 22h8" />
          </svg>
          Start Voice Chat
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
      {/* Voice Mode Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <span className="font-medium">Voice Chat Active</span>
            <span className="text-blue-100 text-sm"></span>
          </div>
          <button
            onClick={onStopVoiceMode}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            End Voice Chat
          </button>
        </div>
      </div>

      {/* Voice Interface */}
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          {/* Status Display */}
          <div className={`rounded-2xl border-2 p-6 mb-6 transition-all duration-300 ${getStateColor()}`}>
            <div className="flex items-center justify-center gap-4 mb-4">
              {getStateIcon()}
              <div className="text-center">
                <div className="text-lg font-semibold">{getStateText()}</div>
                {transcript && (
                  <div className="text-sm mt-2 p-3 bg-white/70 rounded-lg">
                    <strong>You said:</strong> "{transcript}"
                  </div>
                )}
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-200 rounded-lg text-red-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{error}</span>
                  <button
                    onClick={onClearError}
                    className="text-red-500 hover:text-red-700"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Language Selector */}
          <div className="mb-6 flex items-center justify-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">Speech Language:</span>
              <LanguageSelector
                currentLanguage={selectedLanguage}
                onLanguageChange={onLanguageChange}
                disabled={voiceState === VOICE_STATES.LISTENING || voiceState === VOICE_STATES.PROCESSING}
              />
            </div>
            <div className="text-xs text-gray-500">
              {getLanguageByCode(selectedLanguage).nativeName} recognition active
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-center gap-4">
            {voiceState === VOICE_STATES.IDLE && (
              <button
                onClick={onStartListening}
                className="flex items-center gap-2 px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                  <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
                  <path d="M12 18v4" />
                  <path d="M8 22h8" />
                </svg>
                Tap to Speak
              </button>
            )}

            {voiceState === VOICE_STATES.LISTENING && (
              <button
                onClick={onStopListening}
                className="flex items-center gap-2 px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all duration-300 shadow-lg hover:shadow-xl animate-pulse"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 6h12v12H6z" />
                </svg>
                Stop Recording
              </button>
            )}

            {voiceState === VOICE_STATES.SPEAKING && (
              <button
                onClick={onStopSpeaking}
                className="flex items-center gap-2 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
                Stop Speaking
              </button>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p className="mb-2">            </p>
            <p className="text-xs text-gray-500">
              Voice input uses WebKit Speech Recognition with multi-language support • Audio output uses ElevenLabs (Shivi voice) • Enhanced speed with SSML + Web Audio API
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceChatInterface;
