import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTranslationContext } from '../contexts/TranslationContext';

// Component for translating text dynamically
const TranslatedText = ({ 
  children, 
  fallback, 
  translationKey,
  className = "",
  as: Component = "span",
  ...props 
}) => {
  const { t } = useTranslation();
  const { translateText, isTranslating, currentLanguage } = useTranslationContext();
  const [translatedText, setTranslatedText] = useState(children || fallback || "");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const performTranslation = async () => {
      // If we have a translation key, use i18next first
      if (translationKey) {
        const i18nextTranslation = t(translationKey, fallback || children);
        if (i18nextTranslation !== (fallback || children)) {
          setTranslatedText(i18nextTranslation);
          return;
        }
      }

      // If current language is English or no text to translate, use original
      if (currentLanguage === 'en' || !children) {
        setTranslatedText(children || fallback || "");
        return;
      }

      // Use Google Translate API for dynamic translation
      if (children && typeof children === 'string') {
        setIsLoading(true);
        try {
          const translated = await translateText(children, currentLanguage);
          setTranslatedText(translated);
        } catch (error) {
          console.error('Translation failed:', error);
          setTranslatedText(children);
        } finally {
          setIsLoading(false);
        }
      }
    };

    performTranslation();
  }, [children, fallback, translationKey, currentLanguage, t, translateText]);

  if (isLoading || isTranslating) {
    return (
      <Component className={`${className} animate-pulse`} {...props}>
        {children || fallback}
      </Component>
    );
  }

  return (
    <Component className={className} {...props}>
      {translatedText}
    </Component>
  );
};

export default TranslatedText;
