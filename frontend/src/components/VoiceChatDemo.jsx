import React from 'react';
import { useVoiceChat, VOICE_STATES } from '../hooks/useVoiceChat';

const VoiceChatDemo = () => {
  const {
    voiceState,
    isVoiceMode,
    error,
    transcript,
    startVoiceMode,
    stopVoiceMode,
    startListening,
    stopListening,
    speakResponse,
    stopSpeaking,
    clearError,
  } = useVoiceChat();

  const handleTestTTS = async () => {
    const testText = "Hello! I am Shivi, your AI assistant. I'm here to help you with farming and agriculture questions. How can I assist you today?";
    try {
      await speakResponse(testText);
    } catch (error) {
      console.error('TTS test failed:', error);
    }
  };

  const handleVoiceInput = async () => {
    if (voiceState === VOICE_STATES.LISTENING) {
      const result = await stopListening();
      if (result) {
        console.log('Transcript received:', result);
      }
    } else {
      await startListening();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
            Voice Chat Demo - Shivi Assistant
          </h1>

          {/* Voice Mode Toggle */}
          <div className="mb-8 text-center">
            {!isVoiceMode ? (
              <button
                onClick={startVoiceMode}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                🎤 Start Voice Chat Mode
              </button>
            ) : (
              <button
                onClick={stopVoiceMode}
                className="px-8 py-4 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all duration-300 shadow-lg"
              >
                🔴 Stop Voice Chat Mode
              </button>
            )}
          </div>

          {/* Status Display */}
          <div className="mb-8">
            <div className="bg-gray-50 rounded-lg p-6 border">
              <h3 className="text-lg font-semibold mb-4">Status</h3>
              <div className="space-y-2">
                <p><strong>Voice Mode:</strong> {isVoiceMode ? '🟢 Active' : '🔴 Inactive'}</p>
                <p><strong>State:</strong> {voiceState}</p>
                {transcript && (
                  <p><strong>Last Transcript:</strong> "{transcript}"</p>
                )}
                {error && (
                  <div className="bg-red-100 border border-red-200 rounded p-3 mt-4">
                    <p className="text-red-700"><strong>Error:</strong> {error}</p>
                    <button
                      onClick={clearError}
                      className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Clear Error
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Test Controls */}
          {isVoiceMode && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* Voice Input Test */}
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <h4 className="font-semibold mb-4 text-blue-800">Voice Input Test</h4>
                <button
                  onClick={handleVoiceInput}
                  disabled={voiceState === VOICE_STATES.PROCESSING || voiceState === VOICE_STATES.SPEAKING}
                  className={`w-full py-3 rounded-lg transition-all duration-300 ${
                    voiceState === VOICE_STATES.LISTENING
                      ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  } disabled:opacity-50`}
                >
                  {voiceState === VOICE_STATES.LISTENING ? 'Stop Recording' : 'Start Recording'}
                </button>
                <p className="text-sm text-blue-600 mt-2">
                  Test speech recognition with Google Speech-to-Text
                </p>
              </div>

              {/* TTS Test */}
              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <h4 className="font-semibold mb-4 text-green-800">Text-to-Speech Test</h4>
                <button
                  onClick={handleTestTTS}
                  disabled={voiceState === VOICE_STATES.SPEAKING}
                  className="w-full py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-300 disabled:opacity-50"
                >
                  {voiceState === VOICE_STATES.SPEAKING ? 'Speaking...' : 'Test Shivi Voice'}
                </button>
                <p className="text-sm text-green-600 mt-2">
                  Test ElevenLabs TTS with Shivi voice
                </p>
              </div>

              {/* Stop All */}
              <div className="bg-orange-50 rounded-lg p-6 border border-orange-200">
                <h4 className="font-semibold mb-4 text-orange-800">Stop All</h4>
                <button
                  onClick={stopSpeaking}
                  className="w-full py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all duration-300"
                >
                  🛑 Stop Speaking
                </button>
                <p className="text-sm text-orange-600 mt-2">
                  Stop any currently playing audio
                </p>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
            <h3 className="text-lg font-semibold mb-4 text-yellow-800">Instructions</h3>
            <div className="space-y-2 text-yellow-700">
              <p>1. Click "Start Voice Chat Mode" to enable voice features</p>
              <p>2. Use "Start Recording" to test speech input</p>
              <p>3. Use "Test Shivi Voice" to hear the ElevenLabs TTS output</p>
              <p>4. In the main chat, the voice mode will automatically handle conversations</p>
              <p className="mt-4 text-sm">
                <strong>Note:</strong> Make sure your microphone is enabled and you have a stable internet connection.
                The system uses Google Speech-to-Text for input and ElevenLabs for output.
              </p>
            </div>
          </div>

          {/* Back to Chat */}
          <div className="mt-8 text-center">
            <a
              href="/chat"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              ← Back to Chat
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceChatDemo;
