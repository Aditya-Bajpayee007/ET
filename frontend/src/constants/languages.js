// Supported languages for speech recognition
export const SUPPORTED_LANGUAGES = [
  {
    code: "en-US",
    name: "English (US)",
    flag: "🇺🇸",
    nativeName: "English"
  },
  {
    code: "hi-IN",
    name: "Hindi",
    flag: "🇮🇳",
    nativeName: "हिंदी"
  },
  {
    code: "kn-IN",
    name: "Kannada",
    flag: "🇮🇳",
    nativeName: "ಕನ್ನಡ"
  },
  {
    code: "gu-IN",
    name: "Gujarati",
    flag: "🇮🇳",
    nativeName: "ગુજરાતી"
  },
  {
    code: "bn-IN",
    name: "Bengali",
    flag: "🇮🇳",
    nativeName: "বাংলা"
  },
  {
    code: "ta-IN",
    name: "Tamil",
    flag: "🇮🇳",
    nativeName: "தமிழ்"
  },
  {
    code: "te-IN",
    name: "Telugu",
    flag: "🇮🇳",
    nativeName: "తెలుగు"
  },
  {
    code: "ml-IN",
    name: "Malayalam",
    flag: "🇮🇳",
    nativeName: "മലയാളം"
  },
  {
    code: "mr-IN",
    name: "Marathi",
    flag: "🇮🇳",
    nativeName: "मराठी"
  },
  {
    code: "pa-IN",
    name: "Punjabi",
    flag: "🇮🇳",
    nativeName: "ਪੰਜਾਬੀ"
  },
  {
    code: "or-IN",
    name: "Odia",
    flag: "🇮🇳",
    nativeName: "ଓଡ଼ିଆ"
  }
];

export const DEFAULT_LANGUAGE = "en-US";

// Get language by code
export const getLanguageByCode = (code) => {
  return SUPPORTED_LANGUAGES.find(lang => lang.code === code) || SUPPORTED_LANGUAGES[0];
};

// Check if WebKit Speech Recognition is supported
export const isWebKitSpeechSupported = () => {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
};
