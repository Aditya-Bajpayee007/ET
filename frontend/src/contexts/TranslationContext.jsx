import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import translationService from '../services/translationService';

const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [isTranslating, setIsTranslating] = useState(false);
  const [supportedLanguages, setSupportedLanguages] = useState([]);
  const [translationError, setTranslationError] = useState(null);

  // Load supported languages on component mount
  useEffect(() => {
    const loadSupportedLanguages = async () => {
      try {
        const languages = await translationService.getSupportedLanguages();
        setSupportedLanguages(languages);
      } catch (error) {
        console.error('Error loading supported languages:', error);
        setTranslationError(error.message);
      }
    };

    loadSupportedLanguages();
  }, []);

  // Auto-translate content when language changes
  useEffect(() => {
    const translatePageContent = async () => {
      if (i18n.language === 'en') return; // Skip if English

      setIsTranslating(true);
      setTranslationError(null);

      try {
        // Find all text elements that need translation
        const textElements = document.querySelectorAll('[data-translate]');
        const textsToTranslate = Array.from(textElements).map(el => el.dataset.originalText || el.textContent);

        if (textsToTranslate.length > 0) {
          const translations = await translationService.translateBatch(
            textsToTranslate,
            i18n.language,
            'en'
          );

          // Update the DOM with translations
          textElements.forEach((element, index) => {
            if (translations[index]) {
              element.textContent = translations[index];
            }
          });
        }
      } catch (error) {
        console.error('Auto-translation failed:', error);
        setTranslationError(error.message);
      } finally {
        setIsTranslating(false);
      }
    };

    // Debounce the translation to avoid too many API calls
    const timeoutId = setTimeout(translatePageContent, 500);
    return () => clearTimeout(timeoutId);
  }, [i18n.language]);

  // Enhanced translate function
  const translateText = async (text, targetLanguage) => {
    if (!text || !targetLanguage) return text;

    setIsTranslating(true);
    setTranslationError(null);

    try {
      const translation = await translationService.translateText(text, targetLanguage);
      return translation;
    } catch (error) {
      console.error('Translation error:', error);
      setTranslationError(error.message);
      return text;
    } finally {
      setIsTranslating(false);
    }
  };

  // Detect language function
  const detectLanguage = async (text) => {
    try {
      return await translationService.detectLanguage(text);
    } catch (error) {
      console.error('Language detection error:', error);
      setTranslationError(error.message);
      return 'en';
    }
  };

  const value = {
    translateText,
    detectLanguage,
    isTranslating,
    supportedLanguages,
    translationError,
    currentLanguage: i18n.language,
    changeLanguage: i18n.changeLanguage
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslationContext = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslationContext must be used within a TranslationProvider');
  }
  return context;
};

export default TranslationProvider;
