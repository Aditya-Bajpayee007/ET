import { useTranslation } from 'react-i18next';
import { useState, useCallback } from 'react';
import translationService from '../services/translationService';

// Custom hook that combines i18next with Google Translate API
export const useEnhancedTranslation = () => {
  const { t: i18nT, i18n } = useTranslation();
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState(null);

  // Enhanced translation function that falls back to Google Translate
  const t = useCallback(async (key, fallback, options = {}) => {
    try {
      // First try i18next translation
      const translation = i18nT(key, fallback, options);
      
      // If the translation is the same as fallback and we're not in English,
      // try Google Translate
      if (translation === fallback && i18n.language !== 'en' && fallback) {
        setIsTranslating(true);
        setTranslationError(null);
        
        try {
          const googleTranslation = await translationService.translateText(
            fallback,
            i18n.language,
            'en'
          );
          setIsTranslating(false);
          return googleTranslation;
        } catch (error) {
          console.warn('Google Translate fallback failed:', error);
          setTranslationError(error.message);
          setIsTranslating(false);
          return translation;
        }
      }
      
      return translation;
    } catch (error) {
      console.error('Translation error:', error);
      setTranslationError(error.message);
      return fallback || key;
    }
  }, [i18nT, i18n.language]);

  // Synchronous translation function (standard i18next)
  const tSync = useCallback((key, fallback, options = {}) => {
    return i18nT(key, fallback, options);
  }, [i18nT]);

  // Batch translation function
  const translateBatch = useCallback(async (textArray, targetLanguage) => {
    if (!targetLanguage) targetLanguage = i18n.language;
    
    setIsTranslating(true);
    setTranslationError(null);
    
    try {
      const translations = await translationService.translateBatch(
        textArray,
        targetLanguage,
        'en'
      );
      setIsTranslating(false);
      return translations;
    } catch (error) {
      console.error('Batch translation error:', error);
      setTranslationError(error.message);
      setIsTranslating(false);
      return textArray;
    }
  }, [i18n.language]);

  // Change language function
  const changeLanguage = useCallback(async (languageCode) => {
    try {
      await i18n.changeLanguage(languageCode);
      localStorage.setItem('selectedLanguage', languageCode);
      
      // Clear translation cache when language changes
      translationService.clearCache();
      
      return true;
    } catch (error) {
      console.error('Language change error:', error);
      setTranslationError(error.message);
      return false;
    }
  }, [i18n]);

  return {
    t,
    tSync,
    translateBatch,
    changeLanguage,
    currentLanguage: i18n.language,
    isTranslating,
    translationError,
    i18n
  };
};

export default useEnhancedTranslation;
