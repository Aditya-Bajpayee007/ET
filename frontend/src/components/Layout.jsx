import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import geminiTranslationService from "../services/geminiTranslationService";
import TranslateAllButton from "./TranslateAllButton";

const STORAGE_KEY = "gemini_selected_language";

const Layout = () => {
	const location = useLocation();
	const navigate = useNavigate();
	const { t } = useTranslation();
	const [user, setUser] = useState(null);
	const [isLoading, setIsLoading] = useState(true);

	const prevPathRef = useRef(location.pathname);
	const isInitialMount = useRef(true);

	useEffect(() => {
		const checkAuth = async () => {
			try {
				const response = await fetch("http://localhost:8000/auth/me", {
					credentials: "include",
				});
				if (response.ok) {
					const userData = await response.json();
					setUser(userData);
				} else {
					setUser(null);
				}
			} catch (error) {
				console.error("Auth check failed:", error);
				setUser(null);
			} finally {
				setIsLoading(false);
			}
		};

		checkAuth();
	}, [location.pathname]);

	// Auto-translate on route change
	useEffect(() => {
		const translatePageOnRouteChange = async () => {
			const savedLanguage = localStorage.getItem(STORAGE_KEY);

			// Skip if English or no saved language
			if (!savedLanguage || savedLanguage === "en") {
				return;
			}

			// Skip on initial mount if we just loaded (TranslateAllButton will handle it)
			if (isInitialMount.current) {
				isInitialMount.current = false;
				return;
			}

			// Only translate if path actually changed
			if (prevPathRef.current !== location.pathname) {
				const currentPath = location.pathname;
				prevPathRef.current = currentPath;

				// Clear stored original text from previous page
				geminiTranslationService.clearStoredOriginalText();

				// Wait for React to render and DOM to be ready
				// Use multiple strategies to ensure content is loaded
				const attemptTranslation = async (retryCount = 0) => {
					try {
						// Wait progressively longer on retries
						const delay = 200 + retryCount * 300;
						await new Promise((resolve) => setTimeout(resolve, delay));

						// Attempt translation
						const result = await geminiTranslationService.translatePageContent(savedLanguage, "en");

						if (!result.success && retryCount < 2) {
							// Retry if failed and we haven't exceeded retries
							console.log(`Translation attempt ${retryCount + 1} failed, retrying...`);
							return attemptTranslation(retryCount + 1);
						}

						if (result.success) {
							console.log(`Page translated to ${savedLanguage} successfully`);
						}
					} catch (error) {
						console.error("Auto-translation on route change failed:", error);
						if (retryCount < 2) {
							// Retry on error
							setTimeout(() => attemptTranslation(retryCount + 1), 500);
						}
					}
				};

				attemptTranslation();
			}
		};

		translatePageOnRouteChange();
	}, [location.pathname]);

	return (
		<div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex flex-col">
			{/* Header */}
			<header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-green-100 sticky top-0 z-50">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex justify-between items-center h-16">
						{/* Logo */}
						<Link
							to="/"
							className="flex items-center space-x-2 group"
						>
							<div className="w-8 h-8 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center p-1">
								<img
									src="/src/assets/leaf (1).png"
									alt="KisanMitra Logo"
									className="w-full h-full object-contain"
								/>
							</div>
							<h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent group-hover:from-green-700 group-hover:to-emerald-700 transition-all duration-300">{t("home.brandName", "KisanMitra")}</h1>
						</Link>

						{/* Navigation */}
						<nav className="hidden md:flex items-center space-x-8">
							{[
								{ name: t("nav.home", "Home"), path: "/" },
								{
									name: t("nav.farmersNews", "Farmers News"),
									path: "/farmers-news",
								},
								{ name: t("nav.aboutUs", "About Us"), path: "/about" },
								{ name: t("nav.kisansahayak", "Kisan-Sahayak"), path: "/kisansahayak" },
								{ name: t("nav.feedback", "Feedback"), path: "/feedback" },
							].map((item) => (
								<Link
									key={item.name}
									to={item.path}
									className={`text-sm font-medium transition-all duration-300 hover:text-green-600 relative group ${location.pathname === item.path ? "text-green-600" : "text-gray-700"}`}
								>
									{item.name}
									<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-green-600 group-hover:w-full transition-all duration-300"></span>
								</Link>
							))}
						</nav>

						{/* Auth buttons and Language Selector */}
						<div className="flex items-center space-x-4">
							{/* Translate All Button */}
							<TranslateAllButton />
							{/* Language Selector */}
							{/* <TranslationLanguageSelector /> */}

							{isLoading ? (
								<div className="flex items-center justify-center">
									<div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
								</div>
							) : user ? (
								<div className="flex items-center space-x-4">
									<span className="text-sm text-gray-700">
										{t("nav.welcome", "Welcome, {{name}}", {
											name: user.name || user.username,
										})}
									</span>
									<button
										onClick={async () => {
											try {
												const response = await fetch("http://localhost:8000/auth/logout", {
													method: "POST",
													credentials: "include",
												});
												if (response.ok) {
													setUser(null);
													navigate("/");
												} else {
													console.error("Logout failed");
													navigate("/");
												}
											} catch (error) {
												console.error("Logout error:", error);
												navigate("/");
											}
										}}
										className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
									>
										{t("nav.logout", "Logout")}
									</button>
								</div>
							) : (
								<>
									<Link
										to="/login"
										className="text-green-600 hover:text-green-700 font-medium text-sm transition-colors duration-300"
									>
										{t("nav.login", "Login")}
									</Link>
									<Link
										to="/signup"
										className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
									>
										{t("nav.signUp", "Sign Up")}
									</Link>
								</>
							)}
						</div>
					</div>
				</div>
			</header>

			{/* Main content */}
			<main className="flex-1">
				<Outlet />
			</main>

			{/* Footer */}
			<footer className="bg-gradient-to-r from-green-800 to-emerald-800 text-white">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
					<div className="grid md:grid-cols-3 gap-8">
						{/* Company info */}
						<div className="col-span-1">
							<div className="flex items-center space-x-2 mb-4">
								<div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center p-1">
									<img
										src="/src/assets/leaf (1).png"
										alt="KisanMitra Logo"
										className="w-full h-full object-contain"
									/>
								</div>
								<h3 className="text-xl font-bold">{t("home.brandName", "KisanMitra")}</h3>
							</div>
							<p className="text-green-100 text-sm leading-relaxed">{t("footer.companyDesc", "Empowering farmers with AI-driven insights for sustainable agriculture and better crop management.")}</p>
						</div>

						{/* Quick links */}
						<div>
							<h4 className="text-lg font-semibold mb-4">{t("footer.quickLinks", "Quick Links")}</h4>
							<ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
								{[
									{ label: t("nav.home", "Home"), path: "/" },
									{
										label: t("nav.farmersNews", "Farmers News"),
										path: "/farmers-news",
									},
									{ label: t("nav.aboutUs", "About Us"), path: "/about" },
									{ label: t("nav.kisansahayak", "Kisan-Sahayak"), path: "/kisansahayak" },
									{ label: t("nav.feedback", "FeedBack"), path: "/feedback" },
								].map((link) => (
									<li key={link.label}>
										<Link
											to={link.path}
											className="text-green-100 hover:text-white transition-colors duration-300"
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>

						{/* Services */}
						<div>
							<h4 className="text-lg font-semibold mb-4">{t("footer.ourServices", "Our Services")}</h4>
							<ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-green-100">
								<li>{t("footer.diseaseIdentification", "Disease Identification")}</li>
								<li>{t("footer.documentAnalysis", "Document Analysis")}</li>
								<li>{t("footer.realTimeAlerts", "Real-time Alerts")}</li>
								<li>{t("footer.cropMonitoring", "Crop Monitoring")}</li>
							</ul>
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
};

export default Layout;
