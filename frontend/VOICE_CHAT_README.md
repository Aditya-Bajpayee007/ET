# Voice Chat Feature - Implementation Guide

## Overview

This implementation adds a comprehensive voice chat feature to your React application, similar to ChatGPT's voice mode. It combines Google Speech-to-Text for input and ElevenLabs for natural-sounding voice output using the "Shivi" voice.

## Features

- **🎤 Speech Input**: Google Speech-to-Text with multi-dialect support
- **🔊 Voice Output**: ElevenLabs TTS with the "Shivi" voice (BYoWSRudHCnfmjFrtcSW)
- **🎛️ Seamless Integration**: Toggle between text and voice modes
- **🔄 Auto-conversation**: Automatic speech-to-response-to-speech flow
- **💬 Fallback Support**: Web Speech API fallback for speech input
- **⚡ Real-time Processing**: Live transcription and voice synthesis

## Components Added

### 1. Core Services
- `src/services/speechService.js` - Main speech handling service
- `src/services/backendSpeechService.js` - Backend API integration helpers

### 2. React Hooks
- `src/hooks/useVoiceChat.js` - Voice chat state management hook

### 3. UI Components  
- `src/components/VoiceChatInterface.jsx` - Voice mode UI interface
- `src/components/VoiceChatDemo.jsx` - Demo/testing component

### 4. Enhanced Components
- `src/components/Chat.jsx` - Updated with voice integration

## Configuration

### API Keys & Settings
```javascript
// ElevenLabs Configuration
API_KEY: "sk_2428ad82ec5586218e892ede68c80b289fd429af115b51d5"
VOICE_ID: "BYoWSRudHCnfmjFrtcSW" (Shivi voice)
```

### Environment Variables
Create `.env.local` from `.env.example`:
```bash
REACT_APP_API_BASE_URL=http://localhost:8000
REACT_APP_ELEVENLABS_API_KEY=your_elevenlabs_key
REACT_APP_ELEVENLABS_VOICE_ID=BYoWSRudHCnfmjFrtcSW
REACT_APP_VOICE_CHAT_ENABLED=true
```

## Backend Requirements

To fully utilize Google Speech-to-Text, implement these backend endpoints:

### 1. Speech-to-Text Endpoint
```python
# POST /api/speech-to-text
# Accept: multipart/form-data
# Returns: {"transcript": "transcribed text"}

@app.post("/api/speech-to-text")
async def speech_to_text(audio: UploadFile = File(...)):
    # Use Google Cloud Speech-to-Text API
    # See backendSpeechService.js for full implementation example
```

### 2. Text-to-Speech Endpoint  
```python
# POST /api/text-to-speech
# Accept: JSON with text and voice settings
# Returns: Audio buffer (audio/mpeg)

@app.post("/api/text-to-speech") 
async def text_to_speech(request: TTSRequest):
    # Use ElevenLabs API
    # See backendSpeechService.js for full implementation example
```

### 3. Health Check Endpoint
```python
# GET /api/speech/health
# Returns: {"status": "healthy"}

@app.get("/api/speech/health")
async def health_check():
    return {"status": "healthy"}
```

## Usage

### 1. Basic Integration
```jsx
import { useVoiceChat } from './hooks/useVoiceChat';
import VoiceChatInterface from './components/VoiceChatInterface';

function MyComponent() {
  const voiceChat = useVoiceChat();
  
  return (
    <VoiceChatInterface
      {...voiceChat}
    />
  );
}
```

### 2. Voice State Management
```jsx
const {
  voiceState,          // Current state (idle, listening, processing, speaking)
  isVoiceMode,         // Whether voice mode is active
  error,               // Any error messages
  transcript,          // Latest speech transcript
  startVoiceMode,      // Enable voice mode
  stopVoiceMode,       // Disable voice mode  
  startListening,      // Start speech input
  stopListening,       // Stop speech input
  speakResponse,       // Generate and play TTS
  stopSpeaking,        // Stop current TTS playback
  clearError           // Clear error state
} = useVoiceChat();
```

### 3. Voice Response Integration
```jsx
// In your chat message handler
const handleAssistantResponse = async (responseText) => {
  // Add to chat history
  setChatHistory(prev => [...prev, {role: 'assistant', content: responseText}]);
  
  // If in voice mode, speak the response
  if (isVoiceMode && responseText) {
    const cleanText = responseText
      .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove markdown
      .replace(/\[.*?\]\(.*?\)/g, '')   // Remove links
      .trim();
    
    await speakResponse(cleanText);
  }
};
```

## Voice States

The system uses these voice states:

- `IDLE` - Ready for interaction
- `LISTENING` - Recording user speech
- `PROCESSING` - Transcribing audio
- `SPEAKING` - Playing TTS response
- `ERROR` - Error occurred

## Browser Compatibility

### Requirements
- **Speech Input**: Chrome, Edge, Safari (Web Speech API)
- **Audio Output**: All modern browsers (Web Audio API)
- **Microphone**: Requires user permission

### Permissions
Users will be prompted for microphone access. The system gracefully handles:
- Permission denied
- No microphone available
- Audio capture errors

## Testing

### 1. Demo Component
Use the `VoiceChatDemo` component to test features:
```bash
# Add to your routing
import VoiceChatDemo from './components/VoiceChatDemo';

// Route: /voice-demo
<Route path="/voice-demo" element={<VoiceChatDemo />} />
```

### 2. Manual Testing
1. Enable voice mode
2. Test speech input with "Start Recording"
3. Test TTS with "Test Shivi Voice"
4. Verify full conversation flow

## Troubleshooting

### Common Issues

**1. No Speech Recognition**
- Check browser compatibility (Chrome/Edge recommended)
- Verify microphone permissions
- Ensure HTTPS connection (required for some browsers)

**2. ElevenLabs TTS Failures**
- Verify API key is correct
- Check API quota/rate limits
- Ensure voice ID is valid

**3. Backend Connection Issues**
- Check API endpoints are running
- Verify CORS configuration
- Check network connectivity

**4. Audio Playback Issues**
- User must interact with page before audio can play
- Check browser's autoplay policies
- Verify audio codec support

### Debug Mode
Enable debug logging:
```javascript
// In speechService.js
const DEBUG = true;
```

## Performance Considerations

### Audio Optimization
- Audio is streamed, not fully buffered
- Automatic codec selection (WebM/MP3)
- Efficient memory management for audio data

### API Usage
- Backend preferred over direct API calls
- Automatic fallback mechanisms
- Error recovery and retries

### User Experience
- Visual feedback for all states
- Graceful error handling
- Non-blocking UI updates

## Security Notes

### API Keys
- Store ElevenLabs API key securely on backend
- Never expose API keys in frontend code
- Use environment variables for configuration

### Audio Data
- Audio is processed client-side when possible
- Temporary audio data is cleared after processing
- No audio data is stored permanently

## Future Enhancements

### Potential Improvements
- **Multi-language Support**: Dynamic language detection
- **Voice Profiles**: Multiple voice options
- **Conversation Memory**: Context-aware responses  
- **Background Processing**: Non-blocking audio processing
- **Custom Wake Words**: "Hey Shivi" activation
- **Emotion Detection**: Tone-based response adaptation

### Advanced Features
- **Conversation Summarization**: Auto-generate chat summaries
- **Voice Commands**: Direct action triggers
- **Audio Quality Enhancement**: Noise reduction/filtering
- **Real-time Translation**: Multi-language conversations

## Support

For issues or questions about the voice chat implementation:
1. Check browser console for error messages
2. Verify API endpoints are responding
3. Test individual components using the demo page
4. Check microphone permissions and audio settings

The implementation provides a robust foundation for voice-enabled chat experiences while maintaining compatibility and providing graceful fallbacks.
