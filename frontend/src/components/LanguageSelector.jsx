import React, { useState } from 'react';
import { SUPPORTED_LANGUAGES, getLanguageByCode } from '../constants/languages';

const LanguageSelector = ({ currentLanguage, onLanguageChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedLang = getLanguageByCode(currentLanguage);

  const handleLanguageSelect = (languageCode) => {
    onLanguageChange(languageCode);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left">
      {/* Language Selector Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="text-lg" role="img" aria-label={selectedLang.name}>
          {selectedLang.flag}
        </span>
        <div className="flex flex-col items-start min-w-0">
          <span className="text-sm font-medium text-gray-900 truncate">
            {selectedLang.nativeName}
          </span>
          <span className="text-xs text-gray-500 truncate">
            {selectedLang.name}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Options List */}
          <div className="absolute right-0 z-20 mt-1 w-72 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-auto">
            <div className="p-2">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1 mb-1">
                Select Speech Language
              </div>
              
              {SUPPORTED_LANGUAGES.map((language) => (
                <button
                  key={language.code}
                  onClick={() => handleLanguageSelect(language.code)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 rounded-md transition-colors ${
                    currentLanguage === language.code
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      : 'text-gray-900'
                  }`}
                  role="option"
                  aria-selected={currentLanguage === language.code}
                >
                  <span className="text-lg" role="img" aria-label={language.name}>
                    {language.flag}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm truncate">
                        {language.nativeName}
                      </span>
                      {currentLanguage === language.code && (
                        <svg className="w-4 h-4 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 truncate block">
                      {language.name} ({language.code})
                    </span>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="border-t border-gray-200 px-3 py-2 bg-gray-50 text-xs text-gray-600 rounded-b-lg">
              💡 WebKit Speech Recognition supports all these languages
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LanguageSelector;
