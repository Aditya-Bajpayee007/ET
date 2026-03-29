import { useState } from "react";

/*
 * Note: This component uses 'lucide-react' for icons.
 * You would need to install it in your project:
 * npm install lucide-react
 *
 * For this single-file demo, we'll use simple text/emoji placeholders
 * for icons. If you were building this, you'd uncomment the icon imports.
 */
// import {
//   CalendarDays,
//   ClipboardList,
//   AlertTriangle,
//   DollarSign,
//   Info,
//   Link as LinkIcon,
//   Settings,
//   Menu,
//   X,
//   Loader2,
//   MapPin,
//   Target,
//   Atom, // for Organic Matter
//   FlaskConical, // for pH
//   Layers, // for Texture
//   ThermometerSun, // for Zone
//   Droplets // for Water
// } from 'lucide-react';

// --- Icon Placeholders ---
const ICONS = {
	CalendarDays: () => <span className="text-xl">📅</span>,
	ClipboardList: () => <span className="text-xl">📋</span>,
	AlertTriangle: () => <span className="text-xl">⚠️</span>,
	DollarSign: () => <span className="text-xl">💰</span>,
	Info: () => <span className="text-xl">ℹ️</span>,
	LinkIcon: () => <span className="text-xl">🔗</span>,
	Settings: () => <span className="text-xl">⚙️</span>,
	Menu: () => <span className="text-xl">☰</span>,
	X: () => <span className="text-xl">✕</span>,
	Loader2: ({ className }) => <div className={`animate-spin ${className}`}>🌀</div>,
	MapPin: () => <span className="text-xl">📍</span>,
	Target: () => <span className="text-xl">🎯</span>,
	Atom: () => <span className="text-xl">⚛️</span>,
	FlaskConical: () => <span className="text-xl">🧪</span>,
	Layers: () => <span className="text-xl">Stacked layers icon</span>,
	ThermometerSun: () => <span className="text-xl">☀️</span>,
	Droplets: () => <span className="text-xl">💧</span>,
};
// --- End Icon Placeholders ---

// --- 1. Main App Component (Dashboard) ---
export default function App() {
	// API Key is hard-coded as requested.
	const API_KEY = "YOUR_GEMINI_API_KEY"; // <-- REPLACE with your actual API key
	const MODEL_NAME = "gemini-2.5-flash-preview-09-2025";
	const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

	// --- State for all inputs ---
	const [location, setLocation] = useState("Jaipur, Rajasthan");
	const [sowingDate, setSowingDate] = useState(new Date().toISOString().split("T")[0]);
	const [soilPH, setSoilPH] = useState("6.5");
	const [soilOM, setSoilOM] = useState("3.5");
	const [soilN, setSoilN] = useState("350");
	const [soilP, setSoilP] = useState("30");
	const [soilK, setSoilK] = useState("200");
	const [soilTexture, setSoilTexture] = useState("Loamy");
	const [hardinessZone, setHardinessZone] = useState("7");
	const [waterAvailability, setWaterAvailability] = useState("Medium");

	// --- State for results ---
	const [cropRecommendations, setCropRecommendations] = useState([]);
	const [calendarTasks, setCalendarTasks] = useState([]);
	const [isLoadingCrops, setIsLoadingCrops] = useState(false);
	const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
	const [error, setError] = useState(null);
	const [calendarForCrop, setCalendarForCrop] = useState(null); // Which crop is the calendar for?

	/**
	 * Helper function for exponential backoff retry
	 */
	const fetchWithBackoff = async (url, options, maxRetries = 3) => {
		let attempt = 0;
		let delay = 1000;
		while (attempt < maxRetries) {
			try {
				const response = await fetch(url, options);
				if (response.ok) {
					return await response.json();
				}
				if (response.status >= 400 && response.status < 500) {
					const errorData = await response.json();
					throw new Error(`Client error: ${response.status} - ${errorData.error?.message || "Check inputs."}`);
				}
				throw new Error(`Server error: ${response.status}`);
			} catch (error) {
				if (attempt === maxRetries - 1) throw error;
				await new Promise((resolve) => setTimeout(resolve, delay));
				delay *= 2;
				attempt++;
			}
		}
	};

	// --- SCHEMA 1: For Crop Recommendation (from your file) ---
	const CROP_RECOMMENDATION_SCHEMA = {
		type: "ARRAY",
		items: {
			type: "OBJECT",
			properties: {
				name: { type: "STRING", description: "The name of the recommended crop." },
				suitability_score: { type: "NUMBER", description: "A calculated match score between 0.0 (worst) and 10.0 (perfect)." },
				rationale: { type: "STRING", description: "A concise reason for the crop's score, mentioning specific matching/limiting factors." },
				ideal_ph: { type: "STRING", description: "The optimal pH range for this crop (e.g., '6.0-7.0')." },
				ideal_water: { type: "STRING", description: "The optimal water need (High, Medium, or Low)." },
				amendment_suggestion: { type: "STRING", description: "A brief suggestion for soil amendment if needed (e.g., 'Add lime to raise pH' or 'Increase NPK')." },
			},
			required: ["name", "suitability_score", "rationale", "ideal_ph", "ideal_water", "amendment_suggestion"],
		},
	};

	// --- SCHEMA 2: For Calendar Tasks (from my previous file) ---
	const CALENDAR_TASKS_SCHEMA = {
		type: "OBJECT",
		properties: {
			calendar_tasks: {
				type: "ARRAY",
				description: "A list of daily or weekly tasks FOR THE RECOMMENDED CROP.",
				items: {
					type: "OBJECT",
					properties: {
						day: { type: "NUMBER", description: "The day number in the cycle (e.g., 1, 7, 14)" },
						date: { type: "STRING", description: "The calculated calendar date (e.g., 'Nov 1, 2025')" },
						title: { type: "STRING", description: "The short task title (e.g., 'Sowing & First Irrigation')" },
						description: { type: "STRING", description: "A 1-2 sentence description of the task." },
						type: {
							type: "STRING",
							enum: ["task", "warning", "info"],
							description: "Type of entry: 'task' for work, 'warning' for risks, 'info' for tips",
						},
					},
					required: ["day", "date", "title", "description", "type"],
				},
			},
		},
		required: ["calendar_tasks"],
	};

	/**
	 * --- API Call 1: Fetches Top 5 Crop Recommendations ---
	 */
	const handleAnalyzeCrops = async (e) => {
		e.preventDefault();
		if (!API_KEY) {
			setError("Please paste your Gemini API Key into the API_KEY constant in KisanMitraDashboard.jsx.");
			return;
		}

		setIsLoadingCrops(true);
		setError(null);
		setCropRecommendations([]);
		setCalendarTasks([]); // Clear old calendar
		setCalendarForCrop(null); // Clear old calendar crop

		const systemPrompt = "You are a world-class agronomist and soil scientist. Your task is to recommend the top 5 most suitable crops for the user's exact soil and climate conditions. The recommended crops MUST be species that are commonly and successfully cultivated in INDIA. Analyze the parameters provided and return a JSON array containing only the top 5 crops, sorted by 'suitability_score' (10.0 being perfect).";

		const userPrompt = `
      Analyze the following conditions and recommend the 5 best crops suitable for India:
      - Soil pH: ${soilPH}
      - Organic Matter (%): ${soilOM}
      - Soil Nitrogen (N): ${soilN} mg/kg (or Kg/ha, use as provided)
      - Soil Phosphorus (P): ${soilP} mg/kg (or Kg/ha, use as provided)
      - Soil Potassium (K): ${soilK} mg/kg (or Kg/ha, use as provided)
      - Soil Texture: ${soilTexture}
      - Location (for climate context): ${location}
      - Hardiness Zone: ${hardinessZone}
      - Water Availability (Rainfall/Irrigation): ${waterAvailability}
    `;

		const payload = {
			contents: [{ role: "user", parts: [{ text: userPrompt }] }],
			systemInstruction: { parts: [{ text: systemPrompt }] },
			generationConfig: {
				responseMimeType: "application/json",
				responseSchema: CROP_RECOMMENDATION_SCHEMA,
				temperature: 0.3,
				maxOutputTokens: 8192,
			},
		};

		try {
			const result = await fetchWithBackoff(API_URL, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			const candidate = result.candidates?.[0];
			if (!candidate || !candidate.content?.parts?.[0]?.text) {
				throw new Error("Invalid response structure from API.");
			}

			const jsonResponse = JSON.parse(candidate.content.parts[0].text);
			if (!Array.isArray(jsonResponse) || jsonResponse.length === 0) {
				throw new Error("Model returned empty or malformed crop list.");
			}

			setCropRecommendations(jsonResponse);
		} catch (err) {
			console.error(err);
			setError(err.message || "An error occurred while analyzing crops.");
		} finally {
			setIsLoadingCrops(false);
		}
	};

	/**
	 * --- API Call 2: Fetches 90-Day Calendar for a specific crop ---
	 */
	const handleGenerateCalendar = async (cropName) => {
		if (!API_KEY) {
			setError("API Key is missing. Please add it to the code.");
			return;
		}

		setIsLoadingCalendar(true);
		setError(null);
		setCalendarTasks([]);
		setCalendarForCrop(cropName); // Set which crop we are loading for

		const systemPrompt = "You are a world-class agronomist and soil scientist based in India. Your goal is to create a detailed, 90-day action plan for a farmer. You must follow the provided JSON schema exactly.";

		const userPrompt = `
      Generate a 90-day task calendar for a farmer based on the following data:
      
      Farmer's Data:
      - CROP TO PLANT: ${cropName}
      - Soil pH: ${soilPH}
      - Organic Matter (%): ${soilOM}
      - Soil Nitrogen (N): ${soilN} mg/kg
      - Soil Phosphorus (P): ${soilP} mg/kg
      - Soil Potassium (K): ${soilK} mg/kg
      - Soil Texture: ${soilTexture}
      - Location (for climate context): ${location}
      - Hardiness Zone: ${hardinessZone}
      - Water Availability: ${waterAvailability}
      - Sowing Date: ${sowingDate}

      Instructions:
      1.  **Generate Fertilizer Plan:** Create an optimal 90-day fertilizer plan (basal dose, top dressings) for the *${cropName}* based on the provided NPK values.
      2.  **Generate Task Calendar:** Create a 90-day calendar for *${cropName}*, starting from the Sowing Date.
      3.  **Integrate Plan:** Integrate the fertilizer plan as 'task' entries into the calendar on the correct days.
      4.  **Add Standard Tasks:** Include 'task' entries for irrigation, pruning, and weeding.
      5.  **Add Proactive Warnings:** Add 'warning' tasks for high-risk pest/disease periods for *${cropName}* in *${location}*.
      6.  Return ONE JSON object with the 'calendar_tasks' list.
    `;

		const payload = {
			contents: [{ role: "user", parts: [{ text: userPrompt }] }],
			systemInstruction: { parts: [{ text: systemPrompt }] },
			generationConfig: {
				responseMimeType: "application/json",
				responseSchema: CALENDAR_TASKS_SCHEMA,
				temperature: 0.3,
				maxOutputTokens: 8192,
			},
		};

		try {
			const result = await fetchWithBackoff(API_URL, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			const candidate = result.candidates?.[0];
			if (!candidate || !candidate.content?.parts?.[0]?.text) {
				throw new Error("Invalid response structure from API.");
			}

			const jsonResponse = JSON.parse(candidate.content.parts[0].text);
			if (!jsonResponse.calendar_tasks) {
				throw new Error("Malformed JSON response from API. Missing 'calendar_tasks'.");
			}

			// Sort tasks by day
			const sortedTasks = jsonResponse.calendar_tasks.sort((a, b) => a.day - b.day);
			setCalendarTasks(sortedTasks);
		} catch (err) {
			console.error(err);
			setError(err.message || "An error occurred while generating the calendar.");
		} finally {
			setIsLoadingCalendar(false);
		}
	};

	/**
	 * Handles simulated clicks on smart links
	 */
	const handleSmartLink = (feature) => {
		alert(`(Simulation) Opening the "${feature}" feature...`);
	};

	return (
		<div className="min-h-screen bg-gradient-to-b from-green-100 via-green-50 to-white">
			<main className="container mx-auto max-w-6xl p-4 py-8">
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* --- Left Column: Setup Form --- */}
					<div className="lg:col-span-1">
						<div className="bg-white p-6 rounded-2xl shadow-lg sticky top-8">
							<h2 className="text-2xl font-bold text-green-800 mb-4 flex items-center">
								<ICONS.Settings /> <span className="ml-2">My Farm Plan</span>
							</h2>
							<form
								onSubmit={handleAnalyzeCrops}
								className="space-y-4"
							>
								<h3 className="text-lg font-semibold text-gray-700">Soil Data</h3>
								<div className="grid grid-cols-2 gap-4">
									<FormInput
										label="Soil pH"
										id="ph"
										value={soilPH}
										onChange={(e) => setSoilPH(e.target.value)}
										type="number"
										step="0.1"
									/>
									<FormInput
										label="OM (%)"
										id="om"
										value={soilOM}
										onChange={(e) => setSoilOM(e.target.value)}
										type="number"
										step="0.1"
									/>
								</div>

								<div className="grid grid-cols-3 gap-2">
									<FormInput
										label="N (mg/kg)"
										id="n"
										value={soilN}
										onChange={(e) => setSoilN(e.target.value)}
										type="number"
									/>
									<FormInput
										label="P (mg/kg)"
										id="p"
										value={soilP}
										onChange={(e) => setSoilP(e.target.value)}
										type="number"
									/>
									<FormInput
										label="K (mg/kg)"
										id="k"
										value={soilK}
										onChange={(e) => setSoilK(e.target.value)}
										type="number"
									/>
								</div>

								<FormSelect
									label="Soil Texture"
									id="texture"
									value={soilTexture}
									onChange={(e) => setSoilTexture(e.target.value)}
									options={[
										{ value: "Sandy", label: "Sandy/Sandy Loam" },
										{ value: "Loamy", label: "Loamy/Silt Loam" },
										{ value: "Clayey", label: "Clayey/Clay Loam" },
										{ value: "Peaty", label: "Peaty/Organic" },
									]}
								/>

								<h3 className="text-lg font-semibold text-gray-700 mt-4">Climate & Date</h3>
								<FormInput
									label="Hardiness Zone"
									id="zone"
									value={hardinessZone}
									onChange={(e) => setHardinessZone(e.target.value)}
									type="number"
									step="1"
									min="1"
									max="13"
								/>
								<FormSelect
									label="Water Availability"
									id="water"
									value={waterAvailability}
									onChange={(e) => setWaterAvailability(e.target.value)}
									options={[
										{ value: "High", label: "High (Poor Drainage/High Rain)" },
										{ value: "Medium", label: "Medium (Standard/Consistent)" },
										{ value: "Low", label: "Low (Drought Risk/Arid)" },
									]}
								/>
								<div>
									<label
										htmlFor="location"
										className="block text-sm font-medium text-gray-700"
									>
										Location
									</label>
									<input
										type="text"
										id="location"
										value={location}
										onChange={(e) => setLocation(e.target.value)}
										className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
										required
									/>
								</div>

								<div>
									<label
										htmlFor="sowing-date"
										className="block text-sm font-medium text-gray-700"
									>
										Sowing Date
									</label>
									<input
										type="date"
										id="sowing-date"
										value={sowingDate}
										onChange={(e) => setSowingDate(e.target.value)}
										className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
										required
									/>
								</div>

								<button
									type="submit"
									disabled={isLoadingCrops}
									className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-transform transform hover:bg-green-700 hover:scale-105 disabled:bg-gray-400 disabled:scale-100 flex items-center justify-center"
								>
									{isLoadingCrops ? <ICONS.Loader2 className="h-6 w-6" /> : "Analyze Top 5 Crops"}
								</button>
							</form>
						</div>
					</div>

					{/* --- Right Column: Results Feed --- */}
					<div className="lg:col-span-2">
						{/* --- Top Stat Box --- */}
						<div className="bg-white p-5 rounded-2xl shadow-lg flex items-center space-x-4 mb-8">
							<div className="text-4xl text-indigo-700">
								<ICONS.CalendarDays />
							</div>
							<div>
								<p className="text-sm text-gray-500 font-medium">Selected Sowing Date</p>
								<p className="text-xl font-bold text-gray-800">
									{new Date(sowingDate + "T00:00:00").toLocaleDateString("en-US", {
										year: "numeric",
										month: "long",
										day: "numeric",
									})}
								</p>
							</div>
						</div>

						{/* --- Section 1: Crop Recommendations --- */}
						<h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
							<ICONS.Target /> <span className="ml-2">Top 5 Crop Recommendations</span>
						</h1>

						{/* Error Display */}
						{error && (
							<div
								className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4"
								role="alert"
							>
								<strong className="font-bold">Error: </strong>
								<span className="block sm:inline">{error}</span>
							</div>
						)}

						{/* Loading State for Crops */}
						{isLoadingCrops && (
							<div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl shadow-lg">
								<ICONS.Loader2 className="h-12 w-12 text-green-600" />
								<p className="text-gray-600 mt-4 text-lg font-medium">Analyzing your soil...</p>
								<p className="text-gray-500">Finding the best crops for your farm...</p>
							</div>
						)}

						{/* Empty State for Crops */}
						{!isLoadingCrops && !error && cropRecommendations.length === 0 && (
							<div className="text-center p-12 bg-white rounded-2xl shadow-lg">
								<ICONS.Target className="h-16 w-16 text-gray-400 mx-auto" />
								<h3 className="mt-4 text-xl font-semibold text-gray-700">No crops analyzed</h3>
								<p className="mt-2 text-gray-500">Fill out the form on the left to find your top 5 crops.</p>
							</div>
						)}

						{/* Crop Recommendation List */}
						{cropRecommendations.length > 0 && (
							<div className="space-y-4">
								{cropRecommendations.map((crop, index) => (
									<CropCard
										key={crop.name}
										crop={crop}
										index={index}
										onGeneratePlan={handleGenerateCalendar}
										isLoading={isLoadingCalendar && calendarForCrop === crop.name}
									/>
								))}
							</div>
						)}

						{/* --- Section 2: 90-Day Calendar --- */}
						{calendarTasks.length > 0 && (
							<>
								<h1 className="text-3xl font-bold text-gray-800 mb-6 mt-12 flex items-center">
									<ICONS.CalendarDays /> <span className="ml-2">90-Day Plan for {calendarForCrop}</span>
								</h1>
								<div className="space-y-4">
									{calendarTasks.map((task, index) => (
										<TaskCard
											key={index}
											task={task}
											onSmartLink={handleSmartLink}
										/>
									))}
								</div>
							</>
						)}

						{/* Loading State for Calendar */}
						{isLoadingCalendar && !error && (
							<div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl shadow-lg mt-8">
								<ICONS.Loader2 className="h-12 w-12 text-green-600" />
								<p className="text-gray-600 mt-4 text-lg font-medium">Generating 90-Day Plan for {calendarForCrop}...</p>
								<p className="text-gray-500">This may take a moment.</p>
							</div>
						)}
					</div>
				</div>
			</main>
		</div>
	);
}

// --- Reusable FormInput Component ---
function FormInput({ label, id, ...props }) {
	return (
		<div>
			<label
				htmlFor={id}
				className="block text-sm font-medium text-gray-700"
			>
				{label}
			</label>
			<input
				id={id}
				name={id}
				{...props}
				className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
			/>
		</div>
	);
}

// --- Reusable FormSelect Component ---
function FormSelect({ label, id, value, onChange, options, ...props }) {
	return (
		<div>
			<label
				htmlFor={id}
				className="block text-sm font-medium text-gray-700"
			>
				{label}
			</label>
			<select
				id={id}
				name={id}
				value={value}
				onChange={onChange}
				{...props}
				className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 bg-white"
			>
				{options.map((opt) => (
					<option
						key={opt.value}
						value={opt.value}
					>
						{opt.label}
					</option>
				))}
			</select>
		</div>
	);
}

// --- 3. New Crop Recommendation Card Component ---
function CropCard({ crop, index, onGeneratePlan, isLoading }) {
	const score = parseFloat(crop.suitability_score);
	let backgroundColor, textColor, matchStatus;

	if (score >= 8.5) {
		backgroundColor = "bg-green-100 border-green-500";
		textColor = "text-green-800";
		matchStatus = "Excellent Match";
	} else if (score >= 6.0) {
		backgroundColor = "bg-yellow-100 border-yellow-500";
		textColor = "text-yellow-800";
		matchStatus = "Good Match";
	} else {
		backgroundColor = "bg-red-100 border-red-500";
		textColor = "text-red-800";
		matchStatus = "Potential Match";
	}

	return (
		<div className={`${backgroundColor} p-4 rounded-lg border-b-4 transition duration-300 hover:shadow-md`}>
			<div className="flex justify-between items-start mb-2">
				<h3 className={`text-xl font-bold ${textColor}`}>
					#{index + 1} {crop.name}
				</h3>
				<span className={`text-sm font-semibold p-1 rounded-full ${textColor.replace("-800", "-600")} bg-opacity-75`}>{matchStatus}</span>
			</div>

			<details className="text-gray-700 mt-2">
				<summary className="cursor-pointer text-sm font-semibold text-green-700 hover:text-green-900 transition duration-150">Suitability Score: {score.toFixed(1)} / 10.0 (Click for Details)</summary>
				<div className="mt-2 p-2 bg-white rounded border border-gray-200">
					<p className="text-xs font-semibold mb-1 text-gray-700">Rationale:</p>
					<p className="text-sm text-gray-600 mb-2">{crop.rationale}</p>

					<p className="text-xs mt-3 text-gray-500">
						<span className="font-semibold">Crop Requirements:</span> pH {crop.ideal_ph}, Water: {crop.ideal_water}
						<br />
						<span className="font-semibold text-blue-600">Amendment Suggestion:</span> {crop.amendment_suggestion}
					</p>
				</div>
			</details>

			<button
				onClick={() => onGeneratePlan(crop.name)}
				disabled={isLoading}
				className="mt-4 bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:bg-green-700 hover:scale-105 disabled:bg-gray-400 disabled:scale-100 flex items-center justify-center text-sm"
			>
				{isLoading ? <ICONS.Loader2 className="h-5 w-5" /> : "Generate 90-Day Plan"}
			</button>
		</div>
	);
}

// --- 4. Task Card Component ---
function TaskCard({ task, onSmartLink }) {
	const getCardStyle = (type) => {
		switch (type) {
			case "warning":
				return {
					icon: <ICONS.AlertTriangle />,
					borderColor: "border-red-500",
					bgColor: "bg-red-50",
					titleColor: "text-red-800",
				};
			case "link":
				return {
					icon: <ICONS.LinkIcon />,
					borderColor: "border-green-500",
					bgColor: "bg-green-50",
					titleColor: "text-green-800",
				};
			case "info":
				return {
					icon: <ICONS.Info />,
					borderColor: "border-blue-500",
					bgColor: "bg-blue-50",
					titleColor: "text-blue-800",
				};
			case "task":
			default:
				return {
					icon: <ICONS.ClipboardList />,
					borderColor: "border-gray-400",
					bgColor: "bg-white",
					titleColor: "text-gray-900",
				};
		}
	};

	const { icon, borderColor, bgColor, titleColor } = getCardStyle(task.type);

	return (
		<div className={`p-5 rounded-xl shadow-md ${bgColor} border-l-4 ${borderColor} transition-transform transform hover:scale-[1.02]`}>
			<div className="flex justify-between items-center">
				<div className="flex items-center space-x-3">
					<div className={`text-2xl ${titleColor}`}>{icon}</div>
					<h3 className={`text-lg font-bold ${titleColor}`}>{task.title}</h3>
				</div>
				<div className="flex flex-col items-end">
					<span className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-xs font-semibold">Day {task.day}</span>
					<span className="text-xs text-gray-500 mt-1">{task.date}</span>
				</div>
			</div>
			<p className="text-gray-700 mt-3 ml-10">{task.description}</p>
		</div>
	);
}
