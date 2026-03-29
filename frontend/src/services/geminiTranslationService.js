/**
 * Gemini Translation Service
 * Uses Google Gemini API for translating content
 */

class GeminiTranslationService {
	constructor() {
		// API Key - can be set via environment variable or directly
		// For production, use import.meta.env.VITE_GEMINI_API_KEY
		this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyBbOOy3bQB-5VJm2yXd5JtvAoWL7CRI5j0";
		this.modelName = "gemini-2.0-flash";
		// Construct base URL - the API key should be in the query parameter
		this.baseURL = `https://generativelanguage.googleapis.com/v1beta/models/${this.modelName}:generateContent`;

		// Translation cache to avoid repeated API calls
		this.translationCache = new Map();

		// Language code mapping to Gemini-friendly names
		this.languageMap = {
			en: "English",
			hi: "Hindi",
			gu: "Gujarati",
			bn: "Bengali",
			kn: "Kannada",
			ta: "Tamil",
			te: "Telugu",
			ml: "Malayalam",
			mr: "Marathi",
			pa: "Punjabi",
			or: "Odia",
			ur: "Urdu",
			as: "Assamese",
		};
	}

	/**
	 * Set API key programmatically
	 */
	setApiKey(key) {
		this.apiKey = key;
	}

	/**
	 * Translate a single text using Gemini
	 */
	async translateText(text, targetLanguage, sourceLanguage = "en") {
		if (!text || !text.trim()) return text;
		if (targetLanguage === sourceLanguage) return text;

		// Check cache first
		const cacheKey = `${text}_${sourceLanguage}_${targetLanguage}`;
		if (this.translationCache.has(cacheKey)) {
			return this.translationCache.get(cacheKey);
		}

		try {
			if (!this.apiKey) {
				console.warn("Gemini API key not found");
				return text;
			}

			const targetLangName = this.languageMap[targetLanguage] || targetLanguage;
			const sourceLangName = this.languageMap[sourceLanguage] || sourceLanguage;

			const prompt = `Translate the following text from ${sourceLangName} to ${targetLangName}. Only return the translated text, nothing else:\n\n${text}`;

			const endpoint = `${this.baseURL}?key=${this.apiKey}`;
			const response = await fetch(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					contents: [
						{
							parts: [
								{
									text: prompt,
								},
							],
						},
					],
					generationConfig: {
						temperature: 0.3,
						topK: 40,
						topP: 0.95,
						maxOutputTokens: 1024,
					},
				}),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(`Translation failed: ${errorData.error?.message || response.statusText}`);
			}

			const data = await response.json();
			const translatedText = data.candidates[0]?.content?.parts[0]?.text?.trim() || text;

			// Cache the translation
			this.translationCache.set(cacheKey, translatedText);

			return translatedText;
		} catch (error) {
			console.error("Gemini translation error:", error);
			return text; // Return original text on error
		}
	}

	/**
	 * Translate multiple texts in batch (to optimize API calls)
	 */
	async translateBatch(texts, targetLanguage, sourceLanguage = "en") {
		if (!texts || texts.length === 0) return [];
		if (targetLanguage === sourceLanguage) return texts;

		try {
			if (!this.apiKey) {
				console.warn("Gemini API key not found");
				return texts;
			}

			// Filter out empty texts and check cache
			const textsToTranslate = [];
			const cachedTranslations = [];
			const indices = [];

			texts.forEach((text, index) => {
				if (!text || !text.trim()) {
					cachedTranslations[index] = text;
				} else {
					const cacheKey = `${text}_${sourceLanguage}_${targetLanguage}`;
					if (this.translationCache.has(cacheKey)) {
						cachedTranslations[index] = this.translationCache.get(cacheKey);
					} else {
						textsToTranslate.push(text);
						indices.push(index);
					}
				}
			});

			// If all texts are cached, return cached translations
			if (textsToTranslate.length === 0) {
				return cachedTranslations;
			}

			const targetLangName = this.languageMap[targetLanguage] || targetLanguage;
			const sourceLangName = this.languageMap[sourceLanguage] || sourceLanguage;

			// Combine all texts for batch translation
			const textsList = textsToTranslate.map((t, i) => `${i + 1}. ${t}`).join("\n");

			const prompt = `Translate the following ${textsToTranslate.length} texts from ${sourceLangName} to ${targetLangName}. 
Return ONLY a numbered list of translations, one per line, in the same order. Do not include any explanations or additional text.

Original texts:
${textsList}

Translations:`;

			const endpoint = `${this.baseURL}?key=${this.apiKey}`;
			const response = await fetch(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					contents: [
						{
							parts: [
								{
									text: prompt,
								},
							],
						},
					],
					generationConfig: {
						temperature: 0.3,
						topK: 40,
						topP: 0.95,
						maxOutputTokens: 2048,
					},
				}),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(`Batch translation failed: ${errorData.error?.message || response.statusText}`);
			}

			const data = await response.json();
			let translatedBatch = data.candidates[0]?.content?.parts[0]?.text?.trim() || "";

			// Parse the numbered list of translations
			const translations = translatedBatch
				.split("\n")
				.map((line) => {
					// Remove leading numbers and dots/spaces
					const cleaned = line.replace(/^\d+\.\s*/, "").trim();
					return cleaned;
				})
				.filter((t) => t.length > 0);

			// Fill in cached translations and new translations
			translations.forEach((translation, i) => {
				const originalIndex = indices[i];
				const originalText = textsToTranslate[i];
				const cacheKey = `${originalText}_${sourceLanguage}_${targetLanguage}`;

				this.translationCache.set(cacheKey, translation);
				cachedTranslations[originalIndex] = translation;
			});

			// Fill in any remaining indices (shouldn't happen, but just in case)
			texts.forEach((text, index) => {
				if (cachedTranslations[index] === undefined) {
					cachedTranslations[index] = text;
				}
			});

			return cachedTranslations;
		} catch (error) {
			console.error("Gemini batch translation error:", error);
			return texts; // Return original texts on error
		}
	}

	/**
	 * Wait for DOM to be ready and content to be loaded
	 */
	async waitForDOMReady(maxWait = 2000) {
		return new Promise((resolve) => {
			if (document.readyState === "complete") {
				// Use requestAnimationFrame to wait for React to finish rendering
				requestAnimationFrame(() => {
					setTimeout(resolve, 100); // Small additional delay
				});
				return;
			}

			let attempts = 0;
			const maxAttempts = maxWait / 50;

			const checkReady = () => {
				attempts++;
				if (document.readyState === "complete" || attempts >= maxAttempts) {
					requestAnimationFrame(() => {
						setTimeout(resolve, 100);
					});
				} else {
					setTimeout(checkReady, 50);
				}
			};

			checkReady();
		});
	}

	/**
	 * Clear stored original text data (useful when navigating to new pages)
	 */
	clearStoredOriginalText() {
		try {
			const elements = document.querySelectorAll("[data-original-text]");
			elements.forEach((el) => {
				el.removeAttribute("data-original-text");
			});
		} catch (error) {
			console.warn("Error clearing stored original text:", error);
		}
	}

	/**
	 * Translate all text content on a page
	 */
	async translatePageContent(targetLanguage, sourceLanguage = "en") {
		try {
			// Wait for DOM to be ready
			await this.waitForDOMReady();

			// Get all text nodes that should be translated
			const textElements = this.getTranslatableElements();

			if (textElements.length === 0) {
				// Retry once after a longer delay in case content loads slowly
				await new Promise((resolve) => setTimeout(resolve, 500));
				const retryElements = this.getTranslatableElements();
				if (retryElements.length === 0) {
					return { success: false, message: "No content found to translate" };
				}
				textElements.push(...retryElements);
			}

			const texts = textElements.map((el) => {
				// Always use current text content - don't rely on stored original text
				// This ensures we always translate from the actual current content
				const currentText = el.textContent || "";

				// Store original text ONLY if it hasn't been stored yet
				// This allows us to restore later if needed
				if (!el.dataset.originalText) {
					el.dataset.originalText = currentText;
				}

				// Always return the current text for translation
				// If element was already translated, we still use current text
				// because we want to re-translate or translate correctly
				return currentText;
			});

			if (texts.length === 0 || texts.every((t) => !t.trim())) {
				return { success: false, message: "No content found to translate" };
			}

			// Translate in batches to handle large pages
			const batchSize = 10;
			const translations = [];

			for (let i = 0; i < texts.length; i += batchSize) {
				const batch = texts.slice(i, i + batchSize);
				const batchTranslations = await this.translateBatch(batch, targetLanguage, sourceLanguage);
				translations.push(...batchTranslations);

				// Add a small delay to avoid rate limiting
				if (i + batchSize < texts.length) {
					await new Promise((resolve) => setTimeout(resolve, 500));
				}
			}

			// Update DOM with translations
			textElements.forEach((element, index) => {
				if (translations[index] && translations[index] !== texts[index]) {
					element.textContent = translations[index];
				}
			});

			return { success: true, translated: translations.length };
		} catch (error) {
			console.error("Page translation error:", error);
			return { success: false, message: error.message };
		}
	}

	/**
	 * Restore original English content from stored data attributes
	 */
	restoreOriginalContent() {
		try {
			const textElements = document.querySelectorAll("[data-original-text]");
			textElements.forEach((element) => {
				const originalText = element.dataset.originalText;
				if (originalText) {
					element.textContent = originalText;
					element.removeAttribute("data-original-text");
				}
			});
			return { success: true };
		} catch (error) {
			console.error("Restore original content error:", error);
			return { success: false, message: error.message };
		}
	}

	/**
	 * Get all translatable elements from the page
	 */
	getTranslatableElements() {
		// Select elements that contain user-visible text
		// Focus on main content areas to avoid translating UI elements repeatedly
		const mainSelectors = ["main", "article", "section", "h1", "h2", "h3", "h4", "h5", "h6", "p", "li", "td", "th", "[data-translate]"];

		const allSelectors = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "div", "li", "td", "th", "label", "button:not([aria-label]):not([data-translate-button])", "a:not([aria-label])", "strong", "em", "small", "blockquote", "[data-translate]"];

		const elements = [];
		const processed = new Set();
		const textContentMap = new Map();

		// Helper to check if element should be skipped
		const shouldSkip = (node) => {
			return (
				!node ||
				processed.has(node) ||
				node.tagName === "SCRIPT" ||
				node.tagName === "STYLE" ||
				node.tagName === "NOSCRIPT" ||
				node.closest("script, style, noscript") ||
				!node.textContent?.trim() ||
				node.offsetParent === null || // Hidden element
				window.getComputedStyle(node).visibility === "hidden" ||
				window.getComputedStyle(node).display === "none"
			);
		};

		// Helper to check if element has nested text elements
		const hasNestedTextElements = (node, selectors) => {
			for (const child of node.children) {
				if (
					selectors.some((sel) => {
						try {
							return child.matches && child.matches(sel) && child.textContent?.trim();
						} catch (e) {
							return false;
						}
					})
				) {
					return true;
				}
				if (hasNestedTextElements(child, selectors)) {
					return true;
				}
			}
			return false;
		};

		// Search the entire document, including header and footer
		// This ensures navbar and footer content gets translated
		const rootElement = document.body; // Use body to include all elements (header, main, footer)

		allSelectors.forEach((selector) => {
			try {
				// Search within the root element (body) which includes everything
				const nodes = rootElement.querySelectorAll(selector);
				nodes.forEach((node) => {
					if (shouldSkip(node)) return;

					// Skip if this element is a child of an already processed element
					let isChildOfProcessed = false;
					for (const processedEl of processed) {
						if (processedEl.contains(node) && processedEl !== node) {
							isChildOfProcessed = true;
							break;
						}
					}
					if (isChildOfProcessed) return;

					// Check if element has nested translatable elements
					if (hasNestedTextElements(node, allSelectors)) {
						return; // Skip parent elements, only process leaf nodes
					}

					const text = node.textContent?.trim();
					if (text && text.length > 0) {
						// Skip elements that are inside the TranslateAllButton to avoid translating the button itself
						if (node.closest("[data-translate-button]") || node.closest('button[aria-haspopup="listbox"]')) {
							return;
						}

						// Avoid duplicate text content from similar elements
						const existingEl = textContentMap.get(text);
						if (existingEl && existingEl !== node) {
							// If we have the same text, prefer the element that's not already processed
							if (!processed.has(existingEl)) {
								return; // Skip this one, use the existing one
							}
						}

						processed.add(node);
						textContentMap.set(text, node);
						elements.push(node);
					}
				});
			} catch (e) {
				console.warn(`Error querying selector ${selector}:`, e);
			}
		});

		// Remove elements that are descendants of other elements in the list
		const filteredElements = elements.filter((element) => {
			return !elements.some((other) => {
				return other !== element && other.contains && other.contains(element);
			});
		});

		return filteredElements;
	}

	/**
	 * Clear translation cache
	 */
	clearCache() {
		this.translationCache.clear();
	}

	/**
	 * Get supported languages
	 */
	getSupportedLanguages() {
		return [
			{ code: "en", name: "English", nativeName: "English" },
			{ code: "hi", name: "Hindi", nativeName: "हिन्दी" },
			{ code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
			{ code: "bn", name: "Bengali", nativeName: "বাংলা" },
			{ code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
			{ code: "ta", name: "Tamil", nativeName: "தமிழ்" },
			{ code: "te", name: "Telugu", nativeName: "తెలుగు" },
			{ code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
			{ code: "mr", name: "Marathi", nativeName: "मराठी" },
			{ code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
			{ code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ" },
			{ code: "ur", name: "Urdu", nativeName: "اردو" },
			{ code: "as", name: "Assamese", nativeName: "অসমীয়া" },
		];
	}
}

export default new GeminiTranslationService();
