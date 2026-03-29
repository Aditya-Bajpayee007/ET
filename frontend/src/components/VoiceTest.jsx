import React from 'react';
import { useVoiceChat } from '../hooks/useVoiceChat';

const VoiceTest = () => {
  const { speakResponse, isSpeaking, stopSpeaking } = useVoiceChat();

  const testShiviVoice = async () => {
    const testMessage = "Hello! I'm Shivi, your fast-talking AI assistant for agriculture and farming. I can speak quickly and naturally to help you get information faster. This speed test demonstrates my enhanced voice capabilities with increased tempo and volume.";
    
    try {
      console.log('🎤 Testing Shivi voice with ElevenLabs at increased speed...');
      await speakResponse(testMessage);
      console.log('✅ High-speed voice test completed!');
    } catch (error) {
      console.error('❌ Voice test failed:', error);
    }
  };

  const testShortPhrase = async () => {
    const shortTest = "Testing Shivi's faster speech with high volume and natural flow.";
    
    try {
      await speakResponse(shortTest);
    } catch (error) {
      console.error('Short test failed:', error);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-center">🎤 Shivi Voice Test</h2>
      
      <div className="space-y-4">
        <button
          onClick={testShortPhrase}
          disabled={isSpeaking}
          className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSpeaking ? '🔊 Speaking...' : '🎵 Test Short Phrase'}
        </button>
        
        <button
          onClick={testShiviVoice}
          disabled={isSpeaking}
          className="w-full py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSpeaking ? '🔊 Speaking...' : '🎭 Test Full Shivi Introduction'}
        </button>
        
        <button
          onClick={stopSpeaking}
          disabled={!isSpeaking}
          className="w-full py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🛑 Stop Speaking
        </button>
      </div>
      
      <div className="mt-6 p-4 bg-gray-100 rounded-lg text-sm">
        <p className="font-semibold mb-2">Voice Settings:</p>
        <ul className="space-y-1 text-gray-700">
          <li>• Voice: Shivi (BYoWSRudHCnfmjFrtcSW)</li>
          <li>• Volume: 300% (200% increase)</li>
          <li>• Speed: 140% (25% SSML + 15% Web Audio API)</li>
          <li>• Model: eleven_multilingual_v2</li>
          <li>• Stability: 0.2 (more dynamic)</li>
          <li>• Similarity: 0.85 (better voice match)</li>
          <li>• Style: 0.8 (more natural and fast)</li>
        </ul>
      </div>
      
      <div className="mt-4 text-center text-xs text-gray-500">
        Open browser console to see voice debug info
      </div>
    </div>
  );
};

export default VoiceTest;
