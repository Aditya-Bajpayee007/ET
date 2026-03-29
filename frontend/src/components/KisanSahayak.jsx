import { Award, Check, ChevronDown, Clock, Filter, Globe, MapPin, MessageCircle, Navigation, Phone, Search, Sprout, Star, Tractor, Truck, User, Users, X } from "lucide-react";
import { useState } from "react";
// Import Google Maps components
import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";

// --- Map Configuration ---
const mapContainerStyle = {
	width: "100%",
	height: "100%",
};

// Center the map on Jaipur, Rajasthan
const mapCenter = {
	lat: 26.9124,
	lng: 75.7873,
};
// --- End Map Configuration ---

const KisanSahayak = () => {
	const [language, setLanguage] = useState("hindi");
	const [showPopup, setShowPopup] = useState(false);
	const [popupMode, setPopupMode] = useState("need");
	const [searchLocation, setSearchLocation] = useState("");
	const [filteredFarmers, setFilteredFarmers] = useState([]);
	const [showSuccess, setShowSuccess] = useState(false);
	const [selectedFarmer, setSelectedFarmer] = useState(null);
	const [activeFilter, setActiveFilter] = useState("all");
	const [showMap, setShowMap] = useState(true);
	const [formData, setFormData] = useState({
		helpType: "tractor",
		whenNeeded: "",
		details: "",
		contact: "",
	});

	// --- Google Maps API Loader (Vite version) ---
	const { isLoaded } = useJsApiLoader({
		id: "google-map-script",
		// Use the API key from your .env.local file
		googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
		// You can add libraries here if needed, e.g., ['places']
	});
	// --- End Google Maps API Loader ---

	const content = {
		hindi: {
			title: "किसान सहायक",
			tagline: "हर किसान, दूसरे किसान का सहायक",
			searchPlaceholder: "📍 गाँव का नाम / पिन कोड दर्ज करें",
			searchBtn: "खोजें",
			needHelp: "🚜 मुझे मदद चाहिए",
			offerHelp: "🤝 मैं मदद कर सकता हूँ",
			nearbyFarmers: "आस-पास के किसान",
			away: "किमी दूर",
			call: "कॉल करें",
			message: "संदेश",
			viewProfile: "प्रोफ़ाइल देखें",
			helpTypes: {
				tractor: "ट्रैक्टर",
				labor: "मजदूर",
				seeds: "बीज",
				transport: "परिवहन",
				other: "अन्य",
				all: "सभी",
			},
			available: "उपलब्ध",
			formTitle: {
				need: "मदद का अनुरोध करें",
				offer: "मदद की पेशकश करें",
			},
			selectType: "मदद का प्रकार चुनें",
			whenNeeded: "कब चाहिए?",
			details: "अतिरिक्त जानकारी",
			contact: "संपर्क नंबर",
			cancel: "रद्द करें",
			submit: "सबमिट करें",
			successMsg: "✅ आपका अनुरोध पोस्ट हो गया है। आस-पास के किसान इसे जल्द देखेंगे!",
			tip: "💡 सुझाव: आप अपनी मदद की पेशकश करके पड़ोसी किसानों की मदद कर सकते हैं!",
			detailsPlaceholder: "उदाहरण: गेहूं के खेत के लिए 3 घंटे के लिए ट्रैक्टर चाहिए",
			whenPlaceholder: "उदाहरण: कल सुबह",
			noResults: "कोई परिणाम नहीं मिला।",
			stats: {
				farmers: "पंजीकृत किसान",
				requests: "सफल अनुरोध",
				villages: "गाँव",
			},
			mapView: "मैप व्यू",
			listView: "सूची व्यू",
			filterBy: "फ़िल्टर करें",
			yourLocation: "आपका स्थान",
			experience: "अनुभव",
			years: "साल",
			completedJobs: "कार्य पूर्ण",
			responseTime: "प्रतिक्रिया",
			minutes: "मिनट",
			about: "के बारे में",
			services: "सेवाएं",
			reviews: "समीक्षाएं",
			closeProfile: "बंद करें",
			mapLoading: "...نقशा लोड हो रहा है", // Added loading text
		},
		english: {
			title: "Kisan Sahayak",
			tagline: "Every Farmer, Another Farmers Helper",
			searchPlaceholder: "📍 Enter Village Name / PIN Code",
			searchBtn: "Search",
			needHelp: "🚜 I Need Help",
			offerHelp: "🤝 I Can Offer Help",
			nearbyFarmers: "Nearby Farmers",
			away: "km away",
			call: "Call",
			message: "Message",
			viewProfile: "View Profile",
			helpTypes: {
				tractor: "Tractor",
				labor: "Labor",
				seeds: "Seeds",
				transport: "Transport",
				other: "Other",
				all: "All",
			},
			available: "available",
			formTitle: {
				need: "Request Help",
				offer: "Offer Help",
			},
			selectType: "Select Help Type",
			whenNeeded: "When Needed?",
			details: "Additional Details",
			contact: "Contact Number",
			cancel: "Cancel",
			submit: "Submit",
			successMsg: "✅ Your request has been posted. Nearby farmers will see it soon!",
			tip: "💡 Tip: You can offer your help to nearby farmers and earn trust points!",
			detailsPlaceholder: "e.g., Need tractor for 3 hours in wheat field",
			whenPlaceholder: "e.g., Tomorrow morning",
			noResults: "No results found.",
			stats: {
				farmers: "Registered Farmers",
				requests: "Successful Requests",
				villages: "Villages",
			},
			mapView: "Map View",
			listView: "List View",
			filterBy: "Filter By",
			yourLocation: "Your Location",
			experience: "Experience",
			years: "years",
			completedJobs: "Jobs Done",
			responseTime: "Response",
			minutes: "mins",
			about: "About",
			services: "Services",
			reviews: "Reviews",
			closeProfile: "Close",
			mapLoading: "Loading Map...", // Added loading text
		},
	};

	// --- UPDATED FAKE FARMERS with lat/lng coordinates ---
	const fakeFarmers = [
		{
			id: 1,
			name: "राम सिंह / Ram Singh",
			distance: 2,
			service: "tractor",
			price: "₹300/घंटा",
			village: "धांधा गाँव / Dhandha",
			phone: "+91 98765 43210",
			rating: 4.5,
			reviews: 23,
			experience: 8,
			completedJobs: 156,
			responseTime: 15,
			about: "Experienced tractor owner with modern equipment for all farming needs.",
			services: ["Ploughing", "Harvesting", "Leveling", "Transportation"],
			lat: 26.935,
			lng: 75.8,
		},
		{
			id: 2,
			name: "सुरेश कुमार / Suresh Kumar",
			distance: 3.5,
			service: "labor",
			price: "₹400/दिन",
			village: "रामपुर / Rampur",
			phone: "+91 98765 43211",
			rating: 4.8,
			reviews: 45,
			experience: 12,
			completedJobs: 289,
			responseTime: 10,
			about: "Leading a team of 10 skilled laborers. Specializing in harvesting.",
			services: ["Harvesting", "Sowing", "Weeding", "Crop Management"],
			lat: 26.89,
			lng: 75.77,
		},
		{
			id: 3,
			name: "प्रेम पटेल / Prem Patel",
			distance: 1.8,
			service: "seeds",
			price: "बाजार मूल्य",
			village: "किशनगढ़ / Kishangarh",
			phone: "+91 98765 43212",
			rating: 4.3,
			reviews: 12,
			experience: 5,
			completedJobs: 78,
			responseTime: 20,
			about: "Certified seed supplier with high-quality wheat, rice seeds.",
			services: ["Wheat Seeds", "Rice Seeds", "Vegetable Seeds", "Fertilizers"],
			lat: 26.915,
			lng: 75.75,
		},
		{
			id: 4,
			name: "विक्रम यादव / Vikram Yadav",
			distance: 4.2,
			service: "transport",
			price: "₹500/घंटा",
			village: "मोहनपुर / Mohanpur",
			phone: "+91 98765 43213",
			rating: 4.6,
			reviews: 34,
			experience: 10,
			completedJobs: 203,
			responseTime: 12,
			about: "Reliable transportation service for crops and equipment.",
			services: ["Crop Transport", "Equipment Moving", "Market Delivery"],
			lat: 26.9,
			lng: 75.82,
		},
		{
			id: 5,
			name: "राजेश वर्मा / Rajesh Verma",
			distance: 2.5,
			service: "tractor",
			price: "₹350/घंटा",
			village: "श्यामपुर / Shyampur",
			phone: "+91 98765 43214",
			rating: 4.7,
			reviews: 28,
			experience: 6,
			completedJobs: 142,
			responseTime: 18,
			about: "New generation tractor with GPS and modern attachments.",
			services: ["Precision Ploughing", "Seeding", "Spraying", "Mulching"],
			lat: 26.92,
			lng: 75.79,
		},
		{
			id: 6,
			name: "अशोक मीणा / Ashok Meena",
			distance: 5.1,
			service: "labor",
			price: "₹450/दिन",
			village: "गोविंदपुर / Govindpur",
			phone: "+91 98765 43215",
			rating: 4.4,
			reviews: 19,
			experience: 15,
			completedJobs: 312,
			responseTime: 25,
			about: "Experienced labor contractor with skilled workers.",
			services: ["Harvesting", "Planting", "Irrigation", "General Farming"],
			lat: 26.88,
			lng: 75.81,
		},
		{
			id: 7,
			name: "मुकेश जाट / Mukesh Jat",
			distance: 3.2,
			service: "seeds",
			price: "₹50-200/kg",
			village: "बनसूर / Bansur",
			phone: "+91 98765 43216",
			rating: 4.9,
			reviews: 67,
			experience: 9,
			completedJobs: 234,
			responseTime: 8,
			about: "Premium quality organic seeds and farming inputs supplier.",
			services: ["Organic Seeds", "Hybrid Seeds", "Pesticides", "Soil Testing"],
			lat: 26.94,
			lng: 75.76,
		},
		{
			id: 8,
			name: "दिनेश कुमार / Dinesh Kumar",
			distance: 6.0,
			service: "transport",
			price: "₹600/घंटा",
			village: "पाटन / Patan",
			phone: "+91 98765 43217",
			rating: 4.2,
			reviews: 41,
			experience: 7,
			completedJobs: 187,
			responseTime: 30,
			about: "Heavy-duty truck service for long-distance transportation.",
			services: ["Long Distance", "Cold Storage", "Bulk Grains", "Express"],
			lat: 26.875,
			lng: 75.795,
		},
	];

	const t = content[language];

	const handleSearch = () => {
		if (searchLocation.trim()) {
			// In a real app, you would fetch farmers based on location
			// and potentially geocode the searchLocation to center the map.
			setFilteredFarmers(fakeFarmers);
		}
	};

	const openPopup = (mode) => {
		setPopupMode(mode);
		setShowPopup(true);
	};

	const handleSubmit = () => {
		setShowPopup(false);
		setShowSuccess(true);
		setTimeout(() => setShowSuccess(false), 4000);
		setFormData({
			helpType: "tractor",
			whenNeeded: "",
			details: "",
			contact: "",
		});
	};

	const getServiceIcon = (service) => {
		const icons = {
			tractor: <Tractor className="w-5 h-5" />,
			labor: <Users className="w-5 h-5" />,
			seeds: <Sprout className="w-5 h-5" />,
			transport: <Truck className="w-5 h-5" />,
		};
		return icons[service] || <Tractor className="w-5 h-5" />;
	};

	// --- New function to get custom marker icons ---
	const getMarkerIcon = (service) => {
		const icons = {
			tractor: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
			labor: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
			seeds: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
			transport: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png",
		};
		return icons[service] || "http://maps.google.com/mapfiles/ms/icons/red-dot.png";
	};
	// --- End new function ---

	const filterFarmers = (type) => {
		setActiveFilter(type);
		if (type === "all") {
			setFilteredFarmers([]);
		} else {
			setFilteredFarmers(fakeFarmers.filter((f) => f.service === type));
		}
	};

	const displayFarmers = filteredFarmers.length > 0 ? filteredFarmers : fakeFarmers;

	return (
		<div className="min-h-screen bg-gradient-to-b from-green-50 to-yellow-50">
			{/* ... (Header and Success Message are unchanged) ... */}
			<div className="bg-green-600 text-white shadow-lg sticky top-0 z-40">
				<div className="max-w-7xl mx-auto px-4 py-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="bg-white text-green-600 p-2 rounded-full">
								<Tractor className="w-6 h-6" />
							</div>
							<div>
								<h1 className="text-2xl font-bold">{t.title}</h1>
								<p className="text-green-100 text-sm">{t.tagline}</p>
							</div>
						</div>
						<button
							onClick={() => setLanguage(language === "hindi" ? "english" : "hindi")}
							className="flex items-center gap-2 bg-green-700 hover:bg-green-800 px-4 py-2 rounded-lg transition"
						>
							<Globe className="w-4 h-4" />
							<span className="text-sm font-medium">{language === "hindi" ? "English" : "हिंदी"}</span>
						</button>
					</div>
				</div>
			</div>

			{showSuccess && (
				<div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
					<div className="bg-green-600 text-white px-6 py-4 rounded-lg shadow-xl flex items-center gap-3 animate-pulse">
						<Check className="w-6 h-6" />
						<p className="font-medium">{t.successMsg}</p>
					</div>
				</div>
			)}

			<div className="max-w-7xl mx-auto px-4 py-6">
				{/* ... (Stats, Search Bar, and Help Buttons are unchanged) ... */}
				<div className="grid grid-cols-2 gap-4 mb-6">
					{/* <div className="bg-white rounded-lg shadow-md p-4 text-center transform hover:scale-105 transition">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Users className="w-6 h-6 text-green-600" />
              <div className="text-3xl font-bold text-green-600">2,847</div>
            </div>
            <div className="text-sm text-gray-600">{t.stats.farmers}</div>
          </div> */}
					{/* <div className="bg-white rounded-lg shadow-md p-4 text-center transform hover:scale-105 transition">
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <div className="text-3xl font-bold text-blue-600">5,234</div>
            </div>
            <div className="text-sm text-gray-600">{t.stats.requests}</div>
          </div> */}
				</div>

				<div className="bg-white rounded-xl shadow-lg p-6 mb-6">
					<div className="flex gap-3">
						<input
							type="text"
							placeholder={t.searchPlaceholder}
							value={searchLocation}
							onChange={(e) => setSearchLocation(e.target.value)}
							onKeyPress={(e) => e.key === "Enter" && handleSearch()}
							className="flex-1 px-4 py-3 border-2 border-green-200 rounded-lg focus:outline-none focus:border-green-500 text-lg"
						/>
						<button
							onClick={handleSearch}
							className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition flex items-center gap-2"
						>
							<Search className="w-5 h-5" />
							{t.searchBtn}
						</button>
						<button
							onClick={() => setShowMap(!showMap)}
							className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition flex items-center gap-2"
						>
							<Navigation className="w-5 h-5" />
							{showMap ? t.listView : t.mapView}
						</button>
					</div>
				</div>

				<div className="grid md:grid-cols-2 gap-4 mb-6">
					<button
						onClick={() => openPopup("need")}
						className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white py-6 rounded-xl shadow-lg font-bold text-xl transition transform hover:scale-105"
					>
						{t.needHelp}
					</button>
					<button
						onClick={() => openPopup("offer")}
						className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-6 rounded-xl shadow-lg font-bold text-xl transition transform hover:scale-105"
					>
						{t.offerHelp}
					</button>
				</div>

				{/* ... (Filter section is unchanged) ... */}
				<div className="bg-white rounded-xl shadow-md p-4 mb-6">
					<div className="flex items-center gap-2 mb-3">
						<Filter className="w-5 h-5 text-gray-600" />
						<span className="font-semibold text-gray-700">{t.filterBy}:</span>
					</div>
					<div className="flex flex-wrap gap-2">
						{["all", "tractor", "labor", "seeds", "transport"].map((type) => (
							<button
								key={type}
								onClick={() => filterFarmers(type)}
								className={`px-4 py-2 rounded-lg font-medium transition ${activeFilter === type ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
							>
								{t.helpTypes[type]}
							</button>
						))}
					</div>
				</div>

				{/* --- MODIFIED MAP VIEW --- */}
				{showMap && (
					<div className="bg-white rounded-xl shadow-lg mb-6 overflow-hidden">
						<div className="relative h-96">
							{!isLoaded ? (
								<div className="flex items-center justify-center h-full">
									<p className="text-gray-600 text-lg">{t.mapLoading}</p>
								</div>
							) : (
								<GoogleMap
									mapContainerStyle={mapContainerStyle}
									center={mapCenter}
									zoom={12}
								>
									{/* Map over farmers and display markers */}
									{displayFarmers.map((farmer) => (
										<MarkerF
											key={farmer.id}
											position={{ lat: farmer.lat, lng: farmer.lng }}
											onClick={() => setSelectedFarmer(farmer)}
											icon={{
												url: getMarkerIcon(farmer.service),
											}}
											title={farmer.name.split("/")[1]?.trim()}
										/>
									))}

									{/* You can add a marker for the user's location here if you have it */}
									<MarkerF
										position={mapCenter}
										icon={{
											url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png", // User's location
										}}
										title={t.yourLocation}
									/>
								</GoogleMap>
							)}

							{/* This info box is still useful */}
							<div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 z-10">
								<div className="flex items-center gap-2 mb-2">
									<MapPin className="w-4 h-4 text-blue-600" />
									<span className="text-sm font-semibold text-gray-800">{t.yourLocation}</span>
								</div>
								<p className="text-xs text-gray-600">Jaipur, Rajasthan</p>
								<p className="text-xs text-green-600 mt-1">{displayFarmers.length} farmers nearby</p>
							</div>

							{/* The old legend div is removed as markers are now colored */}
						</div>
					</div>
				)}
				{/* --- END MODIFIED MAP VIEW --- */}

				{/* ... (Nearby Farmers List, Profile Popup, and Form Popup are unchanged) ... */}
				<div className="mb-8">
					<h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
						<MapPin className="w-6 h-6 text-green-600" />
						{t.nearbyFarmers}
						<span className="text-lg font-normal text-gray-500">({displayFarmers.length})</span>
					</h2>

					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
						{displayFarmers.map((farmer) => (
							<div
								key={farmer.id}
								className="bg-white rounded-xl shadow-md hover:shadow-2xl transition p-5 border-2 border-transparent hover:border-green-300 cursor-pointer"
								onClick={() => setSelectedFarmer(farmer)}
							>
								<div className="flex items-start justify-between mb-3">
									<div className="flex items-center gap-3">
										<div className={`p-3 rounded-full ${farmer.service === "tractor" ? "bg-green-100" : farmer.service === "labor" ? "bg-blue-100" : farmer.service === "seeds" ? "bg-yellow-100" : "bg-purple-100"}`}>{getServiceIcon(farmer.service)}</div>
										<div>
											<h3 className="font-bold text-base text-gray-800">{farmer.name.split("/")[1]?.trim()}</h3>
											<p className="text-xs text-gray-500 flex items-center gap-1">
												<MapPin className="w-3 h-3" />
												{farmer.distance} {t.away}
											</p>
										</div>
									</div>
									<div className="flex items-center gap-1 bg-yellow-100 px-2 py-1 rounded">
										<Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
										<span className="font-semibold text-sm">{farmer.rating}</span>
									</div>
								</div>

								<div className="space-y-2 mb-4">
									<div className="flex items-center justify-between">
										<span className="bg-green-500 text-white text-xs px-2 py-1 rounded">{t.helpTypes[farmer.service]}</span>
										<span className="font-bold text-green-700">{farmer.price}</span>
									</div>
									<p className="text-xs text-gray-600">{farmer.village}</p>

									<div className="grid grid-cols-3 gap-2 text-center pt-2 border-t">
										<div>
											<div className="text-xs text-gray-500">{t.experience}</div>
											<div className="font-bold text-sm text-gray-800">
												{farmer.experience} {t.years}
											</div>
										</div>
										<div>
											<div className="text-xs text-gray-500">{t.completedJobs}</div>
											<div className="font-bold text-sm text-gray-800">{farmer.completedJobs}</div>
										</div>
										<div>
											<div className="text-xs text-gray-500">{t.responseTime}</div>
											<div className="font-bold text-sm text-gray-800">
												{farmer.responseTime} {t.minutes}
											</div>
										</div>
									</div>
								</div>

								<div className="flex gap-2">
									<button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition flex items-center justify-center gap-2 text-sm">
										<Phone className="w-4 h-4" />
										{t.call}
									</button>
									<button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition flex items-center justify-center gap-2 text-sm">
										<MessageCircle className="w-4 h-4" />
										{t.message}
									</button>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			{selectedFarmer && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
					<div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
						<div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-t-xl flex items-center justify-between">
							<div className="flex items-center gap-4">
								<div className={`p-4 rounded-full ${selectedFarmer.service === "tractor" ? "bg-white bg-opacity-20" : selectedFarmer.service === "labor" ? "bg-white bg-opacity-20" : selectedFarmer.service === "seeds" ? "bg-white bg-opacity-20" : "bg-white bg-opacity-20"}`}>{getServiceIcon(selectedFarmer.service)}</div>
								<div>
									<h3 className="text-2xl font-bold">{selectedFarmer.name.split("/")[1]?.trim()}</h3>
									<p className="text-green-100 flex items-center gap-2">
										<MapPin className="w-4 h-4" />
										{selectedFarmer.village} • {selectedFarmer.distance} {t.away}
									</p>
								</div>
							</div>
							<button
								onClick={() => setSelectedFarmer(null)}
								className="hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition"
							>
								<X className="w-6 h-6" />
							</button>
						</div>

						<div className="p-6 space-y-6">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
									<span className="text-2xl font-bold text-gray-800">{selectedFarmer.rating}</span>
									<span className="text-gray-500">
										({selectedFarmer.reviews} {t.reviews})
									</span>
								</div>
								<div className="text-right">
									<div className="text-sm text-gray-500">{t.helpTypes[selectedFarmer.service]}</div>
									<div className="text-2xl font-bold text-green-600">{selectedFarmer.price}</div>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
								<div className="text-center">
									<div className="flex items-center justify-center gap-1 mb-1">
										<Award className="w-5 h-5 text-blue-600" />
									</div>
									<div className="text-2xl font-bold text-gray-800">{selectedFarmer.experience}</div>
									<div className="text-xs text-gray-600">
										{t.years} {t.experience}
									</div>
								</div>
								<div className="text-center border-x border-gray-300">
									<div className="flex items-center justify-center gap-1 mb-1">
										<Check className="w-5 h-5 text-green-600" />
									</div>
									<div className="text-2xl font-bold text-gray-800">{selectedFarmer.completedJobs}</div>
									<div className="text-xs text-gray-600">{t.completedJobs}</div>
								</div>
								<div className="text-center">
									<div className="flex items-center justify-center gap-1 mb-1">
										<Clock className="w-5 h-5 text-orange-600" />
									</div>
									<div className="text-2xl font-bold text-gray-800">{selectedFarmer.responseTime}</div>
									<div className="text-xs text-gray-600">
										{t.minutes} {t.responseTime}
									</div>
								</div>
							</div>

							<div>
								<h4 className="font-bold text-lg text-gray-800 mb-2 flex items-center gap-2">
									<User className="w-5 h-5 text-green-600" />
									{t.about}
								</h4>
								<p className="text-gray-600 text-sm leading-relaxed">{selectedFarmer.about}</p>
							</div>

							<div>
								<h4 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
									<Tractor className="w-5 h-5 text-green-600" />
									{t.services}
								</h4>
								<div className="flex flex-wrap gap-2">
									{selectedFarmer.services.map((service, idx) => (
										<span
											key={idx}
											className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium"
										>
											{service}
										</span>
									))}
								</div>
							</div>

							<div className="border-t pt-4">
								<div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-4">
									<p className="text-sm text-blue-800">
										<span className="font-semibold">Contact:</span> {selectedFarmer.phone}
									</p>
								</div>

								<div className="grid grid-cols-2 gap-3">
									<button className="bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold transition flex items-center justify-center gap-2">
										<Phone className="w-5 h-5" />
										{t.call}
									</button>
									<button className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold transition flex items-center justify-center gap-2">
										<MessageCircle className="w-5 h-5" />
										{t.message}
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}

			{showPopup && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
					<div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
						<div className="bg-green-600 text-white p-6 rounded-t-xl flex items-center justify-between">
							<h3 className="text-xl font-bold">{t.formTitle[popupMode]}</h3>
							<button
								onClick={() => setShowPopup(false)}
								className="hover:bg-green-700 p-2 rounded-full transition"
							>
								<X className="w-5 h-5" />
							</button>
						</div>

						<div className="p-6 space-y-4">
							<div>
								<label className="block text-gray-700 font-medium mb-2">{t.selectType}</label>
								<div className="relative">
									<select
										value={formData.helpType}
										onChange={(e) => setFormData({ ...formData, helpType: e.target.value })}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500 appearance-none"
									>
										{Object.entries(t.helpTypes)
											.filter(([key]) => key !== "all")
											.map(([key, value]) => (
												<option
													key={key}
													value={key}
												>
													{value}
												</option>
											))}
									</select>
									<ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
								</div>
							</div>

							<div>
								<label className="block text-gray-700 font-medium mb-2">{t.whenNeeded}</label>
								<input
									type="text"
									placeholder={t.whenPlaceholder}
									value={formData.whenNeeded}
									onChange={(e) => setFormData({ ...formData, whenNeeded: e.target.value })}
									className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
								/>
							</div>

							<div>
								<label className="block text-gray-700 font-medium mb-2">{t.details}</label>
								<textarea
									placeholder={t.detailsPlaceholder}
									value={formData.details}
									onChange={(e) => setFormData({ ...formData, details: e.target.value })}
									className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500 h-24 resize-none"
								/>
							</div>

							<div>
								<label className="block text-gray-700 font-medium mb-2">{t.contact}</label>
								<input
									type="tel"
									placeholder="+91 98765 43210"
									value={formData.contact}
									onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
									className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
								/>
							</div>

							<div className="flex gap-3 pt-4">
								<button
									onClick={() => setShowPopup(false)}
									className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-3 rounded-lg font-medium transition"
								>
									{t.cancel}
								</button>
								<button
									onClick={handleSubmit}
									className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition"
								>
									{t.submit}
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* ... (Footer is unchanged) ... */}
			<div className="bg-green-800 text-white py-8 mt-12">
				<div className="max-w-7xl mx-auto px-4 text-center">
					<p className="text-lg mb-2">©️ 2025 {t.title}</p>
					<p className="text-green-200 text-sm">Built with ❤️ for Indian Farmers</p>
					<p className="text-green-300 text-xs mt-4">{language === "hindi" ? "किसान सहायक किसानों को जोड़ता है। हम वित्तीय लेनदेन या नुकसान के लिए जिम्मेदार नहीं हैं।" : "Kisan Sahayak connects farmers. We are not responsible for financial transactions or damages."}</p>
				</div>
			</div>
		</div>
	);
};

export default KisanSahayak;
