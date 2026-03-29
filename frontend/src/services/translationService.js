import axios from 'axios';

// Google Translate API service
class TranslationService {
  constructor() {
    // You'll need to set your Google Translate API key here
    // For security, this should come from environment variables
    this.apiKey =  '';
    this.baseURL = 'https://translation.googleapis.com/language/translate/v2';
    
    // Cache for translated text to avoid repeated API calls
    this.translationCache = new Map();
  }

  async translateText(text, targetLanguage, sourceLanguage = 'auto') {
    // Check cache first
    const cacheKey = `${text}_${sourceLanguage}_${targetLanguage}`;
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey);
    }

    try {
      if (!this.apiKey) {
        console.warn('Google Translate API key not found');
        return text; // Return original text if no API key
      }

      const response = await axios.post(`${this.baseURL}?key=${this.apiKey}`, {
        q: text,
        source: sourceLanguage,
        target: targetLanguage,
        format: 'text'
      });

      const translatedText = response.data.data.translations[0].translatedText;
      
      // Cache the translation
      this.translationCache.set(cacheKey, translatedText);
      
      return translatedText;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Return original text on error
    }
  }

  async translateBatch(texts, targetLanguage, sourceLanguage = 'auto') {
    try {
      if (!this.apiKey) {
        console.warn('Google Translate API key not found');
        return texts; // Return original texts if no API key
      }

      const response = await axios.post(`${this.baseURL}?key=${this.apiKey}`, {
        q: texts,
        source: sourceLanguage,
        target: targetLanguage,
        format: 'text'
      });

      return response.data.data.translations.map(translation => translation.translatedText);
    } catch (error) {
      console.error('Batch translation error:', error);
      return texts; // Return original texts on error
    }
  }

  async detectLanguage(text) {
    try {
      if (!this.apiKey) {
        console.warn('Google Translate API key not found');
        return 'en'; // Default to English
      }

      const response = await axios.post(`https://translation.googleapis.com/language/translate/v2/detect?key=${this.apiKey}`, {
        q: text
      });

      return response.data.data.detections[0][0].language;
    } catch (error) {
      console.error('Language detection error:', error);
      return 'en'; // Default to English on error
    }
  }

  async getSupportedLanguages() {
    try {
      if (!this.apiKey) {
        // Return Indian languages if no API key
        return [
          { language: 'en', name: 'English' },
          { language: 'hi', name: 'Hindi' },
          { language: 'gu', name: 'Gujarati' },
          { language: 'kn', name: 'Kannada' }
        ];
      }

      const response = await axios.get(`https://translation.googleapis.com/language/translate/v2/languages?key=${this.apiKey}&target=en`);
      return response.data.data.languages;
    } catch (error) {
      console.error('Error fetching supported languages:', error);
      return [];
    }
  }

  clearCache() {
    this.translationCache.clear();
  }
}

export default new TranslationService();
