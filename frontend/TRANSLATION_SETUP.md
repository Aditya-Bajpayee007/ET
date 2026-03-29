# Internationalization (i18n) Setup Guide

## Overview

This project uses **i18next** for internationalization with **Google Translate API** as a fallback for dynamic translations. The setup supports multiple languages and provides both static translations (via i18next) and dynamic translations (via Google Translate API).

## Features

- ✅ Multiple Indian language support (English, Hindi, Gujarati, Kannada)
- ✅ Static translations using i18next
- ✅ Dynamic translations using Google Translate API
- ✅ Language detection
- ✅ Persistent language selection
- ✅ Translation caching for performance
- ✅ Fallback to original text if translation fails
- ✅ Loading states for translations

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory and add your Google Translate API key:

```bash
# Copy from .env.example
REACT_APP_GOOGLE_TRANSLATE_API_KEY=your_google_translate_api_key_here
```

### 2. Getting Google Translate API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the "Cloud Translation API"
4. Create credentials (API Key)
5. Add the API key to your `.env.local` file

### 3. Project Structure

```
src/
├── i18n/
│   └── config.js                 # i18next configuration and resources
├── services/
│   └── translationService.js     # Google Translate API service
├── contexts/
│   └── TranslationContext.jsx    # Translation provider context
├── components/
│   ├── TranslationLanguageSelector.jsx  # Language selector component
│   └── TranslatedText.jsx        # Dynamic text translation component
└── hooks/
    └── useEnhancedTranslation.js  # Enhanced translation hook
```

## Usage

### 1. Basic Translation (i18next)

```jsx
import { useTranslation } from "react-i18next";

function MyComponent() {
	const { t } = useTranslation();

	return (
		<div>
			<h1>{t("nav.home", "Home")}</h1>
			<p>{t("home.subtitle", "AI-powered farming solutions")}</p>
		</div>
	);
}
```

### 2. Dynamic Translation Component

```jsx
import TranslatedText from "./components/TranslatedText";

function MyComponent() {
	return (
		<div>
			<TranslatedText
				translationKey="home.title"
				fallback="Welcome to KisanMitra"
			>
				Welcome to KisanMitra
			</TranslatedText>

			{/* For dynamic content without translation keys */}
			<TranslatedText>This text will be translated dynamically</TranslatedText>
		</div>
	);
}
```

### 3. Using Translation Context

```jsx
import { useTranslationContext } from "../contexts/TranslationContext";

function MyComponent() {
	const { translateText, detectLanguage, isTranslating, currentLanguage } = useTranslationContext();

	const handleTranslate = async () => {
		const translated = await translateText("Hello World", "hi");
		console.log(translated); // "नमस्कार दुनिया"
	};

	return (
		<div>
			<p>Current Language: {currentLanguage}</p>
			{isTranslating && <p>Translating...</p>}
			<button onClick={handleTranslate}>Translate</button>
		</div>
	);
}
```

### 4. Language Selector

The `TranslationLanguageSelector` component is already integrated in the Layout. It provides:

- Dropdown with available languages
- Persistent language selection
- Automatic translation when language changes

## Translation Keys Structure

### Navigation

- `nav.home` - "Home"
- `nav.farmersNews` - "Farmers News"
- `nav.aboutUs` - "About Us"
- `nav.services` - "Services"
- `nav.contact` - "Contact"
- `nav.login` - "Login"
- `nav.signUp` - "Sign Up"
- `nav.logout` - "Logout"
- `nav.welcome` - "Welcome, {{name}}"

### Home Page

- `home.title` - "Welcome to"
- `home.brandName` - "KisanMitra"
- `home.subtitle` - "AI-powered plant identification, disease analysis, and farming insights."
- `home.empoweringText` - "Empowering farmers with smart solutions."
- `home.diseaseIdentifier` - "Disease Identifier"
- `home.diseaseIdentifierDesc` - "AI-powered plant disease detection"
- `home.documentAnalyser` - "Document Analyser"
- `home.documentAnalyserDesc` - "Smart document processing"
- `home.realTimeAlerts` - "Crop Analysis"
- `home.realTimeAlertsDesc` - "Analyse soil based on inputs"

### Footer

- `footer.companyDesc` - "Empowering farmers with AI-driven insights for sustainable agriculture and better crop management."
- `footer.quickLinks` - "Quick Links"
- `footer.ourServices` - "Our Services"
- `footer.diseaseIdentification` - "Disease Identification"
- `footer.documentAnalysis` - "Document Analysis"
- `footer.realTimeAlerts` - "Real-time Alerts"
- `footer.cropMonitoring` - "Crop Monitoring"

### Common

- `common.loading` - "Loading..."
- `common.error` - "Error"
- `common.success` - "Success"
- `common.cancel` - "Cancel"
- `common.save` - "Save"
- `common.edit` - "Edit"
- `common.delete` - "Delete"
- `common.search` - "Search"
- `common.filter` - "Filter"
- `common.back` - "Back"
- `common.next` - "Next"
- `common.previous` - "Previous"
- `common.submit` - "Submit"

### Language Selector

- `language.selectLanguage` - "Select Language"
- `language.english` - "English"
- `language.hindi` - "हिन्दी"
- `language.gujarati` - "ગુજરાતી"
- `language.kannada` - "ಕನ್ನಡ"

## Adding New Languages

### 1. Add to i18n Configuration

Edit `src/i18n/config.js` and add the new language resources:

```javascript
const resources = {
  en: { translation: { /* English translations */ } },
  hi: { translation: { /* Hindi translations */ } },
  gu: { translation: { /* Gujarati translations */ } },
  kn: { translation: { /* Kannada translations */ } },
  // Add new Indian language
  ta: {
    translation: {
      nav: { home: "முகப்பு", ... },
      home: { title: "வரவேற்பு", ... },
      // ... other translations
    }
  }
};
```

### 2. Add to Language Selector

Update `src/components/TranslationLanguageSelector.jsx`:

```javascript
const languages = [
	{ code: "en", name: "English", nativeName: "English", flag: "🇺🇸" },
	{ code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
	{ code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳" },
	{ code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "��" },
	// Add more Indian languages as needed
];
```

## Best Practices

1. **Always provide fallback text** for translation functions
2. **Use translation keys** for static content that should be pre-translated
3. **Use TranslatedText component** for dynamic content
4. **Cache translations** to avoid repeated API calls
5. **Handle errors gracefully** - always show original text if translation fails
6. **Test with different languages** to ensure UI doesn't break with longer text
7. **Use semantic keys** that describe the content, not the location

## Performance Considerations

- Translation results are cached to reduce API calls
- Batch translation is used when possible
- Loading states prevent UI flickering
- Fallbacks ensure the app works even without API access

## Troubleshooting

### Translation not working?

1. Check if the Google Translate API key is set correctly
2. Verify the API key has proper permissions
3. Check browser console for error messages
4. Ensure you're not exceeding API quotas

### UI breaking with translations?

1. Use CSS `overflow-wrap: break-word` for long text
2. Test with languages that have longer text (like German)
3. Use flexbox or grid for responsive layouts
4. Set max-width constraints where needed

### Performance issues?

1. Check if translation cache is working
2. Avoid translating the same text multiple times
3. Use batch translation for multiple texts
4. Consider pre-translating static content

## API Costs

Google Translate API pricing (as of 2024):

- $20 per 1M characters
- First 500,000 characters per month are free

To minimize costs:

1. Cache translations aggressively
2. Pre-translate static content
3. Only translate user-facing text
4. Use batch translations when possible
