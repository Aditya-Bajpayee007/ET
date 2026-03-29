import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import "./App.css";
import Login from "./components/Login";

import AdminDashboard from "./components/AdminDashboard";
import Chat from "./components/Chat";
import DocumentAnalyser from "./components/Document_Analyser";
import FarmersNews from "./components/FarmersNews";
import FeedBack from "./components/FeedBack";
import Home from "./components/Home";
import KisanSahayak from "./components/KisanSahayak";
import Layout from "./components/Layout";
import PlantDiagnosis from "./components/PlantDiagnosis/PlantDiagnosis";
import Signup from "./components/Signup";
import SoilAnalyse from "./components/SoilAnalyse";
import { TranslationProvider } from "./contexts/TranslationContext";
import PrivateRoutes from "./routes/PrivateRoutes";

function App() {
	return (
		<TranslationProvider>
			<Router>
				<Routes>
					<Route element={<Layout />}>
						<Route
							path="/"
							element={<Home />}
						/>
						<Route
							path="/login"
							element={<Login />}
						/>
						<Route
							path="/signup"
							element={<Signup />}
						/>
						<Route
							path="/feedback"
							element={<FeedBack />}
						/>
						<Route
							path="/diagnosis"
							element={<PlantDiagnosis />}
						/>
						<Route
							path="/farmers-news"
							element={<FarmersNews />}
						/>
						<Route
							path="/document"
							element={<DocumentAnalyser />}
						/>
						<Route
							path="/kisansahayak"
							element={<KisanSahayak />}
						/>
						<Route
							path="/admin"
							element={<AdminDashboard />}
						/>
						<Route
							path="/soil-analyse"
							element={<SoilAnalyse />}
						/>
						<Route element={<PrivateRoutes />}>
							<Route
								path="/chat"
								element={<Chat />}
							/>
						</Route>
						<Route
							path="*"
							element={<Navigate to="/" />}
						/>
					</Route>
				</Routes>
			</Router>
		</TranslationProvider>
	);
}

export default App;
