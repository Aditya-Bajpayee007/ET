import { useEffect, useState } from "react";
import geminiTranslationService from "../services/geminiTranslationService";

const STORAGE_KEY = "gemini_selected_language";

const TranslateAllButton = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [isTranslating, setIsTranslating] = useState(false);
	const [currentLanguage, setCurrentLanguage] = useState(() => {
		// Load from localStorage on init
		return localStorage.getItem(STORAGE_KEY) || "en";
	});
	const [translationStatus, setTranslationStatus] = useState(null);

	const languages = geminiTranslationService.getSupportedLanguages();

	// Load saved language on mount
	useEffect(() => {
		const savedLanguage = localStorage.getItem(STORAGE_KEY);
		if (savedLanguage && savedLanguage !== "en") {
			setCurrentLanguage(savedLanguage);
			// Clear any stale original text data
			geminiTranslationService.clearStoredOriginalText();

			// Auto-translate on mount if language is saved and not English
			const translateOnMount = async (retryCount = 0) => {
				try {
					// Wait progressively longer on retries
					const delay = 300 + retryCount * 400;
					await new Promise((resolve) => setTimeout(resolve, delay));

					const result = await geminiTranslationService.translatePageContent(savedLanguage, "en");

					if (!result.success && retryCount < 2) {
						// Retry if failed
						console.log(`Initial translation attempt ${retryCount + 1} failed, retrying...`);
						setTimeout(() => translateOnMount(retryCount + 1), 500);
						return;
					}

					if (result.success) {
						console.log(`Initial page translated to ${savedLanguage} successfully`);
					}
				} catch (error) {
					console.error("Auto-translation on mount failed:", error);
					if (retryCount < 2) {
						setTimeout(() => translateOnMount(retryCount + 1), 500);
					}
				}
			};

			translateOnMount();
		}
	}, []);

	const handleLanguageSelect = async (languageCode) => {
		if (languageCode === currentLanguage) {
			setIsOpen(false);
			return;
		}

		setIsTranslating(true);
		setTranslationStatus(null);
		setIsOpen(false);

		try {
			// If selecting English, restore original content and clear saved language
			if (languageCode === "en") {
				localStorage.removeItem(STORAGE_KEY);
				setCurrentLanguage("en");

				// Restore original content from data attributes
				const restoreResult = geminiTranslationService.restoreOriginalContent();

				if (restoreResult.success) {
					setTranslationStatus({
						type: "success",
						message: "Content restored to English",
					});
					setTimeout(() => setTranslationStatus(null), 3000);
				} else {
					// If restore fails, reload page as fallback
					window.location.reload();
				}
				setIsTranslating(false);
				return;
			}

			// Translate all page content
			const result = await geminiTranslationService.translatePageContent(languageCode, currentLanguage === "en" ? "en" : currentLanguage);

			if (result.success) {
				setCurrentLanguage(languageCode);
				// Save to localStorage for persistence across pages
				localStorage.setItem(STORAGE_KEY, languageCode);
				setTranslationStatus({
					type: "success",
					message: `Page translated to ${languages.find((l) => l.code === languageCode)?.nativeName || languageCode}`,
				});

				// Clear status after 3 seconds
				setTimeout(() => setTranslationStatus(null), 3000);
			} else {
				setTranslationStatus({
					type: "error",
					message: result.message || "Translation failed",
				});
			}
		} catch (error) {
			console.error("Translation error:", error);
			setTranslationStatus({
				type: "error",
				message: "Failed to translate page. Please check your API key.",
			});
		} finally {
			setIsTranslating(false);
		}
	};

	const getCurrentLanguage = () => {
		return languages.find((lang) => lang.code === currentLanguage) || languages[0];
	};

	const getLanguageFlag = (code) => {
		const flagMap = {
			en: "🇬🇧",
			hi: "🇮🇳",
			gu: "🇮🇳",
			bn: "🇮🇳",
			kn: "🇮🇳",
			ta: "🇮🇳",
			te: "🇮🇳",
			ml: "🇮🇳",
			mr: "🇮🇳",
			pa: "🇮🇳",
			or: "🇮🇳",
			ur: "🇵🇰",
			as: "🇮🇳",
		};
		return flagMap[code] || "🌐";
	};

	return (
		<div className="relative inline-block text-left">
			{/* Translate Button */}
			<button
				onClick={() => setIsOpen(!isOpen)}
				disabled={isTranslating}
				className={`inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium text-sm ${isTranslating ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
				aria-expanded={isOpen}
				aria-haspopup="listbox"
				data-translate-button="true"
			>
				{isTranslating ? (
					<>
						<svg
							className="animate-spin h-4 w-4"
							xmlns="http://www.w3.org/2000/svg"
							fill="none"
							viewBox="0 0 24 24"
						>
							<circle
								className="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								strokeWidth="4"
							></circle>
							<path
								className="opacity-75"
								fill="currentColor"
								d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
							></path>
						</svg>
						<span>Translating...</span>
					</>
				) : (
					<>
						<span
							className="text-lg"
							role="img"
							aria-label="Translate"
						>
							🌐
						</span>
						<span>Translate</span>
					</>
				)}
				<svg
					className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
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

			{/* Status Message */}
			{translationStatus && <div className={`fixed top-20 right-4 z-50 px-4 py-2 rounded-lg shadow-lg ${translationStatus.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>{translationStatus.message}</div>}

			{/* Dropdown Menu */}
			{isOpen && !isTranslating && (
				<>
					{/* Backdrop */}
					<div
						className="fixed inset-0 z-10"
						onClick={() => setIsOpen(false)}
					/>

					{/* Dropdown content */}
					<div className="absolute right-0 z-20 w-64 mt-2 origin-top-right bg-white border border-gray-300 rounded-lg shadow-xl max-h-96 overflow-auto">
						<div
							className="py-2"
							role="menu"
						>
							<div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">Select Language</div>

							{languages.map((language) => (
								<button
									key={language.code}
									onClick={() => handleLanguageSelect(language.code)}
									className={`${currentLanguage === language.code ? "bg-blue-50 text-blue-700 border-l-4 border-blue-600" : "text-gray-700 hover:bg-gray-50"} group flex items-center w-full px-4 py-3 text-sm transition-colors duration-150`}
									role="menuitem"
								>
									<span
										className="text-lg mr-3"
										role="img"
										aria-label={language.name}
									>
										{getLanguageFlag(language.code)}
									</span>
									<div className="flex flex-col items-start flex-1">
										<div className="font-medium">{language.nativeName}</div>
										<div className="text-xs text-gray-500">{language.name}</div>
									</div>
									{currentLanguage === language.code && (
										<svg
											className="w-5 h-5 text-blue-600"
											fill="currentColor"
											viewBox="0 0 20 20"
										>
											<path
												fillRule="evenodd"
												d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
												clipRule="evenodd"
											/>
										</svg>
									)}
								</button>
							))}

							<div className="border-t border-gray-200 px-4 py-2 bg-gray-50 text-xs text-gray-600 rounded-b-lg">💡 Powered by Google Gemini AI</div>
						</div>
					</div>
				</>
			)}
		</div>
	);
};

export default TranslateAllButton;
