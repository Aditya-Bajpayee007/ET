// Backend API integration helpers for speech services
// This file contains the client-side helpers for calling Speech Recognition (Web Speech API)
// and ElevenLabs through your backend API

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

export class BackendSpeechService {

  /**
   * Transcribe audio using Web Speech API (browser only).
 * @param {string} language - language code 
   * Supported: 
   *   - "en-US" → English (US)  
   *   - "hi-IN" → Hindi  
   *   - "kn-IN" → Kannada  
   *   - "gu-IN" → Gujarati  
   *   - "bn-IN" → Bengali  
   *   - "ta-IN" → Tamil  
   *   - "te-IN" → Telugu  
   *   - "ml-IN" → Malayalam  
   *   - "mr-IN" → Marathi  
   *   - "pa-IN" → Punjabi  
   *   - "or-IN" → Odia 
   */
  static async transcribeAudio(language = "en-US") {
    return new Promise(async (resolve, reject) => {
      try {
        // Check for microphone permission first
        try {
          await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (permError) {
          reject(new Error("Microphone permission denied. Please allow microphone access."));
          return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
          reject(new Error("SpeechRecognition API not supported in this browser"));
          return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = language;
        recognition.continuous = false; // Changed to false for better reliability
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        let transcript = "";
        let timeoutId = null;
        let isFinished = false;
        let hasStarted = false;
        let silenceTimeout = null;

        const cleanup = () => {
          if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
          }
          if (silenceTimeout) {
            clearTimeout(silenceTimeout);
            silenceTimeout = null;
          }
          if (recognition && !isFinished) {
            try {
              recognition.stop();
            } catch (err) {
              console.warn('Error stopping recognition:', err);
            }
          }
        };

        recognition.onstart = () => {
          console.log('Speech recognition started');
          hasStarted = true;
          // Clear the initial timeout since recognition has started
          if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
          }
        };

        recognition.onspeechstart = () => {
          console.log('Speech detected');
          // Clear any silence timeout when speech is detected
          if (silenceTimeout) {
            clearTimeout(silenceTimeout);
            silenceTimeout = null;
          }
        };

        recognition.onspeechend = () => {
          console.log('Speech ended');
          // Set a short timeout to finish recognition after speech ends
          if (!isFinished) {
            silenceTimeout = setTimeout(() => {
              if (!isFinished) {
                isFinished = true;
                cleanup();
                resolve(transcript.trim());
              }
            }, 1000); // Wait 1 second after speech ends
          }
        };

        recognition.onresult = (event) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          transcript = finalTranscript || interimTranscript;
          console.log('Interim transcript:', interimTranscript);
          console.log('Final transcript:', finalTranscript);

          // If we have a final result, finish immediately
          if (finalTranscript && !isFinished) {
            isFinished = true;
            cleanup();
            resolve(transcript.trim());
          }
        };

        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          isFinished = true;
          cleanup();
          
          let errorMessage = "Speech recognition error: " + event.error;
          if (event.error === 'no-speech') {
            errorMessage = "No speech detected. Please try speaking closer to the microphone.";
          } else if (event.error === 'audio-capture') {
            errorMessage = "Microphone not found or not working. Please check your microphone.";
          } else if (event.error === 'not-allowed') {
            errorMessage = "Microphone access denied. Please allow microphone permissions.";
          }
          
          reject(new Error(errorMessage));
        };

        recognition.onend = () => {
          console.log('Speech recognition ended');
          if (!isFinished) {
            isFinished = true;
            cleanup();
            if (transcript.trim()) {
              resolve(transcript.trim());
            } else {
              reject(new Error("No speech detected. Please try again."));
            }
          }
        };

        console.log('Starting speech recognition...');
        recognition.start();

        // Initial timeout - give more time if recognition hasn't started
        timeoutId = setTimeout(() => {
          if (!isFinished && !hasStarted) {
            isFinished = true;
            cleanup();
            reject(new Error("Speech recognition failed to start. Please check your microphone permissions."));
          }
        }, 10000);

      } catch (error) {
        console.error("Web Speech API error:", error);
        reject(new Error("Failed to transcribe with Web Speech API"));
      }
    });
  }

  // Get TTS audio from ElevenLabs directly (frontend)
  static async synthesizeSpeech(text, voiceId = 'mfMM3ijQgz8QtMeKifko') {
    try {
      const apiKey = "sk_38800389231e63d1bcfc9eaabbebef07b3bda264b41e4c50";
      
      if (!apiKey) {
        throw new Error('ElevenLabs API key not found');
      }

      const speedControlledText = `<speak><prosody rate="1.25">${text}</prosody></speak>`;
      
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text: speedControlledText,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.2,
            similarity_boost: 0.85,
            style: 0.8,
            use_speaker_boost: true
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`ElevenLabs API error! status: ${response.status}`);
      }

      const audioBuffer = await response.arrayBuffer();
      return audioBuffer;
      
    } catch (error) {
      console.error('ElevenLabs TTS error:', error);
      throw new Error('Failed to synthesize speech with ElevenLabs');
    }
  }

  // Check if ElevenLabs API is available
  static async checkServiceHealth() {
    try {
      const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
      
      if (!apiKey) {
        return false;
      }

      const response = await fetch('https://api.elevenlabs.io/v1/voices', {
        method: 'GET',
        headers: {
          'xi-api-key': apiKey,
        },
      });

      return response.ok;
      
    } catch (error) {
      console.error('ElevenLabs health check failed:', error);
      return false;
    }
  }
}
