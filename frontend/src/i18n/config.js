import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

// Translation resources
const resources = {
	en: {
		translation: {
			// Navigation
			nav: {
				home: "Home",
				farmersNews: "Farmers News",
				aboutUs: "About Us",
				services: "Services",
				contact: "Contact",
				login: "Login",
				signUp: "Sign Up",
				logout: "Logout",
				welcome: "Welcome, {{name}}",
			},
			// Home page
			home: {
				title: "Welcome to",
				brandName: "KisanMitra",
				subtitle: "AI-powered plant identification, disease analysis, and farming insights.",
				empoweringText: "Empowering farmers with smart solutions.",
				diseaseIdentifier: "Disease Identifier",
				diseaseIdentifierDesc: "AI-powered plant disease detection",
				documentAnalyser: "Document Analyser",
				documentAnalyserDesc: "Smart document processing",
				realTimeAlerts: "Farm Planner",
				realTimeAlertsDesc: "Crop Recommendation and Farm Planner",
			},
			// Footer
			footer: {
				companyDesc: "Empowering farmers with AI-driven insights for sustainable agriculture and better crop management.",
				quickLinks: "Quick Links",
				ourServices: "Our Services",
				diseaseIdentification: "Disease Identification",
				documentAnalysis: "Document Analysis",
				realTimeAlerts: "Farm Planner",
				cropMonitoring: "Crop Monitoring",
			},
			// Common
			common: {
				loading: "Loading...",
				error: "Error",
				success: "Success",
				cancel: "Cancel",
				save: "Save",
				edit: "Edit",
				delete: "Delete",
				search: "Search",
				filter: "Filter",
				back: "Back",
				next: "Next",
				previous: "Previous",
				submit: "Submit",
			},
			// Language selector
			language: {
				selectLanguage: "Select Language",
				english: "English",
				hindi: "हिन्दी",
				spanish: "Español",
				french: "Français",
				german: "Deutsch",
				chinese: "中文",
				japanese: "日本語",
				korean: "한국어",
				arabic: "العربية",
				portuguese: "Português",
			},
		},
	},
	hi: {
		translation: {
			nav: {
				home: "घर",
				farmersNews: "किसान समाचार",
				aboutUs: "हमारे बारे में",
				services: "सेवाएं",
				contact: "संपर्क",
				login: "लॉग इन करें",
				signUp: "साइन अप करें",
				logout: "लॉग आउट",
				welcome: "स्वागत है, {{name}}",
			},
			home: {
				title: "आपका स्वागत है",
				brandName: "किसानमित्र",
				subtitle: "AI-संचालित पौधे की पहचान, रोग विश्लेषण, और खेती की जानकारी।",
				empoweringText: "स्मार्ट समाधानों के साथ किसानों को सशक्त बनाना।",
				diseaseIdentifier: "रोग पहचानकर्ता",
				diseaseIdentifierDesc: "AI-संचालित पौधे की बीमारी का पता लगाना",
				documentAnalyser: "दस्तावेज़ विश्लेषक",
				documentAnalyserDesc: "स्मार्ट दस्तावेज़ प्रसंस्करण",
				realTimeAlerts: "रीयल-टाइम अलर्ट",
				realTimeAlertsDesc: "तुरंत खेती की सूचनाएं",
			},
			footer: {
				companyDesc: "टिकाऊ कृषि और बेहतर फसल प्रबंधन के लिए AI-संचालित अंतर्दृष्टि के साथ किसानों को सशक्त बनाना।",
				quickLinks: "त्वरित लिंक",
				ourServices: "हमारी सेवाएं",
				diseaseIdentification: "रोग पहचान",
				documentAnalysis: "दस्तावेज़ विश्लेषण",
				realTimeAlerts: "रीयल-टाइम अलर्ट",
				cropMonitoring: "फसल निगरानी",
			},
			common: {
				loading: "लोड हो रहा है...",
				error: "त्रुटि",
				success: "सफलता",
				cancel: "रद्द करें",
				save: "सहेजें",
				edit: "संपादित करें",
				delete: "हटाएं",
				search: "खोजें",
				filter: "फ़िल्टर",
				back: "वापस",
				next: "अगला",
				previous: "पिछला",
				submit: "जमा करें",
			},
			language: {
				selectLanguage: "भाषा चुनें",
				english: "अंग्रेजी",
				hindi: "हिन्दी",
				gujarati: "गुजराती",
				kannada: "कन्नड़",
			},
		},
	},
	gu: {
		translation: {
			nav: {
				home: "ઘર",
				farmersNews: "ખેડૂત સમાચાર",
				aboutUs: "અમારા વિશે",
				services: "સેવાઓ",
				contact: "સંપર્ક",
				login: "લૉગ ઇન કરો",
				signUp: "સાઇન અપ કરો",
				logout: "લૉગ આઉટ",
				welcome: "સ્વાગત છે, {{name}}",
			},
			home: {
				title: "આપનું સ્વાગત છે",
				brandName: "કિસાનમિત્ર",
				subtitle: "AI-સંચાલિત છોડની ઓળખ, રોગ વિશ્લેષણ, અને ખેતીની માહિતી.",
				empoweringText: "સ્માર્ટ સોલ્યુશન્સ સાથે ખેડૂતોને સશક્ત બનાવવું.",
				diseaseIdentifier: "રોગ ઓળખનાર",
				diseaseIdentifierDesc: "AI-સંચાલિત છોડના રોગની શોધ",
				documentAnalyser: "દસ્તાવેજ વિશ્લેષક",
				documentAnalyserDesc: "સ્માર્ટ દસ્તાવેજ પ્રક્રિયા",
				realTimeAlerts: "વાસ્તવિક સમયની ચેતવણી",
				realTimeAlertsDesc: "તાત્કાલિક ખેતીની સૂચનાઓ",
			},
			footer: {
				companyDesc: "ટકાઉ કૃષિ અને બહેતર પાક વ્યવસ્થાપન માટે AI-સંચાલિત અંતદૃષ્ટિ સાથે ખેડૂતોને સશક્ત બનાવવું.",
				quickLinks: "ઝડપી લિંક્સ",
				ourServices: "અમારી સેવાઓ",
				diseaseIdentification: "રોગ ઓળખ",
				documentAnalysis: "દસ્તાવેજ વિશ્લેષણ",
				realTimeAlerts: "વાસ્તવિક સમયની ચેતવણી",
				cropMonitoring: "પાક મોનિટરિંગ",
			},
			common: {
				loading: "લોડ થઈ રહ્યું છે...",
				error: "ભૂલ",
				success: "સફળતા",
				cancel: "રદ કરો",
				save: "સાચવો",
				edit: "સંપાદિત કરો",
				delete: "કાઢી નાખો",
				search: "શોધો",
				filter: "ફિલ્ટર",
				back: "પાછળ",
				next: "આગામી",
				previous: "પહેલાનું",
				submit: "સબમિટ કરો",
			},
			language: {
				selectLanguage: "ભાષા પસંદ કરો",
				english: "અંગ્રેજી",
				hindi: "હિંદી",
				gujarati: "ગુજરાતી",
				kannada: "કન્નડ",
			},
		},
	},
	kn: {
		translation: {
			nav: {
				home: "ಮನೆ",
				farmersNews: "ರೈತ ಸುದ್ದಿ",
				aboutUs: "ನಮ್ಮ ಬಗ್ಗೆ",
				services: "ಸೇವೆಗಳು",
				contact: "ಸಂಪರ್ಕ",
				login: "ಲಾಗಿನ್ ಮಾಡಿ",
				signUp: "ಸೈನ್ ಅಪ್ ಮಾಡಿ",
				logout: "ಲಾಗ್ ಔಟ್",
				welcome: "ಸ್ವಾಗತ, {{name}}",
			},
			home: {
				title: "ನಿಮಗೆ ಸ್ವಾಗತ",
				brandName: "ಕಿಸಾನ್‌ಮಿತ್ರ",
				subtitle: "AI-ಚಾಲಿತ ಸಸ್ಯ ಗುರುತಿಸುವಿಕೆ, ರೋಗ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಕೃಷಿ ಒಳನೋಟಗಳು.",
				empoweringText: "ಸ್ಮಾರ್ಟ್ ಪರಿಹಾರಗಳೊಂದಿಗೆ ರೈತರನ್ನು ಸಶಕ್ತಗೊಳಿಸುವುದು.",
				diseaseIdentifier: "ರೋಗ ಗುರುತಿಸುವವ",
				diseaseIdentifierDesc: "AI-ಚಾಲಿತ ಸಸ್ಯ ರೋಗ ಪತ್ತೆ",
				documentAnalyser: "ದಾಖಲೆ ವಿಶ್ಲೇಷಕ",
				documentAnalyserDesc: "ಸ್ಮಾರ್ಟ್ ದಾಖಲೆ ಪ್ರಕ್ರಿಯೆ",
				realTimeAlerts: "ನೈಜ ಸಮಯದ ಎಚ್ಚರಿಕೆಗಳು",
				realTimeAlertsDesc: "ತಕ್ಷಣದ ಕೃಷಿ ಸೂಚನೆಗಳು",
			},
			footer: {
				companyDesc: "ಸಮರ್ಥನೀಯ ಕೃಷಿ ಮತ್ತು ಉತ್ತಮ ಬೆಳೆ ನಿರ್ವಹಣೆಗಾಗಿ AI-ಚಾಲಿತ ಒಳನೋಟಗಳೊಂದಿಗೆ ರೈತರನ್ನು ಸಶಕ್ತಗೊಳಿಸುವುದು.",
				quickLinks: "ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು",
				ourServices: "ನಮ್ಮ ಸೇವೆಗಳು",
				diseaseIdentification: "ರೋಗ ಗುರುತಿಸುವಿಕೆ",
				documentAnalysis: "ದಾಖಲೆ ವಿಶ್ಲೇಷಣೆ",
				realTimeAlerts: "ನೈಜ ಸಮಯದ ಎಚ್ಚರಿಕೆಗಳು",
				cropMonitoring: "ಬೆಳೆ ಮೇಲ್ವಿಚಾರಣೆ",
			},
			common: {
				loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
				error: "ದೋಷ",
				success: "ಯಶಸ್ಸು",
				cancel: "ರದ್ದುಮಾಡಿ",
				save: "ಉಳಿಸಿ",
				edit: "ಸಂಪಾದಿಸಿ",
				delete: "ಅಳಿಸಿ",
				search: "ಹುಡುಕಿ",
				filter: "ಫಿಲ್ಟರ್",
				back: "ಹಿಂದೆ",
				next: "ಮುಂದೆ",
				previous: "ಹಿಂದಿನ",
				submit: "ಸಲ್ಲಿಸಿ",
			},
			language: {
				selectLanguage: "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
				english: "ಇಂಗ್ಲೀಷ್",
				hindi: "ಹಿಂದಿ",
				gujarati: "ಗುಜರಾತಿ",
				kannada: "ಕನ್ನಡ",
			},
		},
	},
};

i18n.use(Backend)
	.use(LanguageDetector)
	.use(initReactI18next)
	.init({
		resources,
		fallbackLng: "en",
		debug: false,

		interpolation: {
			escapeValue: false, // React already does escaping
		},

		detection: {
			order: ["localStorage", "cookie", "navigator", "htmlTag"],
			caches: ["localStorage", "cookie"],
		},
	});

export default i18n;
