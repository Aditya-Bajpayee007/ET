import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";

const Home = () => {
	const navigate = useNavigate();
	const { t } = useTranslation();
	return (
		<div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100 flex items-center justify-center p-6 relative overflow-hidden">
			{/* Animated background elements */}
			<div className="absolute inset-0">
				<div className="absolute top-20 left-20 w-40 h-40 bg-green-200/30 rounded-full blur-xl animate-float"></div>
				<div className="absolute bottom-32 right-16 w-56 h-56 bg-emerald-200/20 rounded-full blur-2xl animate-float-delayed"></div>
				<div className="absolute top-1/3 right-1/4 w-28 h-28 bg-teal-200/25 rounded-full blur-lg animate-float-slow"></div>
			</div>

			{/* Main content */}
			<div className="relative z-10 text-center max-w-5xl mx-auto">
				{/* Hero heading */}
				<h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent leading-tight">
					{t("home.title", "Welcome to")} <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{t("home.brandName", "KisanMitra")}</span>
				</h1>

				{/* Subtitle */}
				<p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
					{t("home.subtitle", "AI-powered plant identification, disease analysis, and farming insights.")}
					<span className="block mt-2 text-green-700 font-medium">{t("home.empoweringText", "Empowering farmers with smart solutions.")}</span>
				</p>

				{/* Feature cards */}
				<div className="grid md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
					<div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-green-100">
						<h3
							className="text-lg font-semibold text-gray-800 mb-2 cursor-pointer"
							onClick={() => {
								navigate("/diagnosis");
							}}
						>
							{t("home.diseaseIdentifier", "Disease Identifier")}
						</h3>
						<p className="text-gray-600 text-sm">{t("home.diseaseIdentifierDesc", "AI-powered plant disease detection")}</p>
					</div>

					<div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-green-100">
						<h3
							className="text-lg font-semibold text-gray-800 mb-2 cursor-pointer"
							onClick={() => {
								navigate("/document");
							}}
						>
							{t("home.documentAnalyser", "Document Analyser")}
						</h3>
						<p className="text-gray-600 text-sm">{t("home.documentAnalyserDesc", "Smart document processing")}</p>
					</div>

					<div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-green-100">
						<h3
							className="text-lg font-semibold text-gray-800 mb-2 cursor-pointer"
							onClick={() => {
								navigate("/soil-analyse");
							}}
						>
							{t("home.realTimeAlerts", "Crop Analysis")}
						</h3>
						<p className="text-gray-600 text-sm">{t("home.realTimeAlertsDesc", "Analyse soil based on inputs")}</p>
					</div>
				</div>

				{/* CTA buttons */}
				<div className="flex flex-col sm:flex-row gap-4 justify-center">
					<Link
						to="/login"
						className="group bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
					>
						<span className="flex items-center justify-center gap-2">
							{t("nav.login", "Login")}
							<svg
								className="w-4 h-4 group-hover:translate-x-1 transition-transform"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M13 7l5 5m0 0l-5 5m5-5H6"
								/>
							</svg>
						</span>
					</Link>
					<Link
						to="/signup"
						className="group bg-white text-green-600 border-2 border-green-600 hover:bg-green-600 hover:text-white font-semibold px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
					>
						<span className="flex items-center justify-center gap-2">
							{t("nav.signUp", "Sign Up")}
							<svg
								className="w-4 h-4 group-hover:translate-x-1 transition-transform"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
								/>
							</svg>
						</span>
					</Link>
				</div>
			</div>

			<style jsx>{`
				@keyframes float {
					0%,
					100% {
						transform: translateY(0px) rotate(0deg);
					}
					50% {
						transform: translateY(-20px) rotate(5deg);
					}
				}
				@keyframes float-delayed {
					0%,
					100% {
						transform: translateY(0px) rotate(0deg);
					}
					50% {
						transform: translateY(-30px) rotate(-3deg);
					}
				}
				@keyframes float-slow {
					0%,
					100% {
						transform: translateY(0px) rotate(0deg);
					}
					50% {
						transform: translateY(-15px) rotate(8deg);
					}
				}
				.animate-float {
					animation: float 6s ease-in-out infinite;
				}
				.animate-float-delayed {
					animation: float-delayed 8s ease-in-out infinite 2s;
				}
				.animate-float-slow {
					animation: float-slow 10s ease-in-out infinite 4s;
				}
			`}</style>
		</div>
	);
};

export default Home;
