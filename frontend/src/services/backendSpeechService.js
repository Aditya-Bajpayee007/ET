// Backend API integration helpers for speech services
// This file contains the client-side helpers for calling Google STT directly (frontend only) 
// and ElevenLabs via your backend API

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

// ⚠️ Put your Google Cloud Speech-to-Text API Key here
const GOOGLE_STT_API_KEY = import.meta.env.VITE_GOOGLE_STT_API_KEY || "YOUR_GOOGLE_API_KEY_HERE";

export class BackendSpeechService {
  
  // Send audio to Google Speech-to-Text directly (frontend only)
  static async transcribeAudio(audioBlob) {
    try {
      const reader = new FileReader();

      return new Promise((resolve, reject) => {
        reader.onloadend = async () => {
          try {
            // Convert audio blob to base64
            const audioBytes = btoa(
              new Uint8Array(reader.result)
                .reduce((data, byte) => data + String.fromCharCode(byte), '')
            );

            const requestBody = {
              config: {
                encoding: "WEBM_OPUS",
                sampleRateHertz: 16000,
                languageCode: "en-US", // primary
                alternativeLanguageCodes: ["hi-IN", "es-ES", "fr-FR"], // ✅ multiple languages
                enableAutomaticPunctuation: true,
                model: "latest_long",
                useEnhanced: true,
                profanityFilter: false,
                speechContexts: [{
                  phrases: ["farming", "agriculture", "crop", "soil", "irrigation", "fertilizer", "pesticide"]
                }]
              },
              audio: {
                content: audioBytes
              }
            };

            const response = await fetch(
              `https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_STT_API_KEY}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody)
              }
            );

            const data = await response.json();
            if (data.error) {
              reject(new Error(data.error.message));
              return;
            }

            const transcript = data.results
              ?.map(r => r.alternatives[0].transcript)
              .join(" ") || "";

            resolve(transcript);

          } catch (err) {
            console.error("Google STT error:", err);
            reject(new Error("Failed to transcribe audio"));
          }
        };

        reader.readAsArrayBuffer(audioBlob);
      });

    } catch (error) {
      console.error('Frontend transcription error:', error);
      throw new Error('Failed to transcribe audio on client');
    }
  }

  // Get TTS audio from backend (using ElevenLabs through backend)
  static async synthesizeSpeech(text, voiceId = 'mfMM3ijQgz8QtMeKifko') {
    try {
      // Add SSML speed control to make speech faster
      const speedControlledText = `<speak><prosody rate="1.25">${text}</prosody></speak>`;
      
      const response = await fetch(`${API_BASE_URL}/api/text-to-speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          text: speedControlledText,
          voice_id: voiceId,
          model_id: 'eleven_multilingual_v2', // Use newer model for better quality
          voice_settings: {
            stability: 0.2, // Lower stability for more expressiveness and faster speech
            similarity_boost: 0.85, // Higher similarity for better voice match
            style: 0.8, // Higher style for more natural and dynamic speech
            use_speaker_boost: true
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${response.status}`);
      }

      const audioBuffer = await response.arrayBuffer();
      return audioBuffer;
      
    } catch (error) {
      console.error('Backend TTS error:', error);
      throw new Error('Failed to synthesize speech on server');
    }
  }

  // Check if backend speech services (TTS) are available
  static async checkServiceHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/speech/health`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      return data.status === 'healthy';
      
    } catch (error) {
      console.error('Service health check failed:', error);
      return false;
    }
  }
}
