import { useState } from "react";

export default function FeedBack() {
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [feature, setFeature] = useState("");
	const [wrongResponse, setWrongResponse] = useState("");
	const [details, setDetails] = useState("");
	const [severity, setSeverity] = useState("medium");
	const [submitting, setSubmitting] = useState(false);
	const [success, setSuccess] = useState("");
	const [error, setError] = useState("");

	const resetForm = () => {
		setName("");
		setContact("");
		setFeature("");
		setWrongResponse("");
		setDetails("");
		setSeverity("medium");
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSuccess("");

		if (!feature.trim() || !wrongResponse.trim()) {
			setError("Please provide the feature name and the incorrect response from the AI.");
			return;
		}

		const payload = {
			name: name.trim() || "Anonymous",
			contact: contact.trim(),
			feature: feature.trim(),
			wrong_response: wrongResponse.trim(),
			details: details.trim(),
			severity,
			created_at: new Date().toISOString(),
		};

		setSubmitting(true);

		try {
			// Try to POST to an assumed backend endpoint. If backend not available,
			// fall back to saving in localStorage for later retrieval.
			const res = await fetch("/feedback", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				// Fallback: save locally
				const stored = JSON.parse(localStorage.getItem("feedback_cache")) || [];
				stored.push(payload);
				localStorage.setItem("feedback_cache", JSON.stringify(stored));
				setSuccess("Feedback saved locally (server unavailable). We'll sync when the backend is reachable.");
			} else {
				setSuccess("Thank you — your feedback has been submitted.");
			}

			resetForm();
		} catch (err) {
			// Network error: save locally
			const stored = JSON.parse(localStorage.getItem("feedback_cache")) || [];
			stored.push(payload);
			localStorage.setItem("feedback_cache", JSON.stringify(stored));
			setError("Network error: feedback saved locally. We'll retry later.");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="p-6 max-w-3xl mx-auto">
			<h1 className="text-3xl font-bold text-green-700 mb-2">Report incorrect AI response</h1>
			<p className="text-sm text-gray-600 mb-6">If the AI returned an incorrect or misleading answer, please report it here. Your report helps us improve the model and fix errors.</p>

			{error && <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-400 text-red-700 rounded">{error}</div>}

			{success && <div className="mb-4 p-3 bg-green-50 border-l-4 border-green-400 text-green-700 rounded">{success}</div>}

			<form
				onSubmit={handleSubmit}
				className="bg-white p-6 rounded-lg shadow"
			>
				<div className="grid grid-cols-1 gap-4">
					<label className="text-sm font-medium text-gray-700">Your name (optional)</label>
					<input
						value={name}
						onChange={(e) => setName(e.target.value)}
						className="w-full p-3 border rounded"
						placeholder="e.g. Ramesh"
					/>

					<label className="text-sm font-medium text-gray-700">Contact (phone or email, optional)</label>
					<input
						value={contact}
						onChange={(e) => setContact(e.target.value)}
						className="w-full p-3 border rounded"
						placeholder="mobile or email"
					/>

					<label className="text-sm font-medium text-gray-700">Feature / Module</label>
					<input
						value={feature}
						onChange={(e) => setFeature(e.target.value)}
						className="w-full p-3 border rounded"
						placeholder="e.g. Crop Recommendation, Plant Doctor"
						required
					/>

					<label className="text-sm font-medium text-gray-700">AI's wrong response (paste exact text)</label>
					<textarea
						value={wrongResponse}
						onChange={(e) => setWrongResponse(e.target.value)}
						className="w-full p-3 border rounded h-28"
						placeholder="Paste the AI's response or a short excerpt here"
						required
					/>

					<label className="text-sm font-medium text-gray-700">Details (what was wrong / expected)</label>
					<textarea
						value={details}
						onChange={(e) => setDetails(e.target.value)}
						className="w-full p-3 border rounded h-28"
						placeholder="Why was this incorrect? What would you expect instead?"
					/>

					<label className="text-sm font-medium text-gray-700">Severity</label>
					<select
						value={severity}
						onChange={(e) => setSeverity(e.target.value)}
						className="w-full p-3 border rounded"
					>
						<option value="low">Low (minor/informational)</option>
						<option value="medium">Medium (misleading but not harmful)</option>
						<option value="high">High (potentially harmful/wrong advice)</option>
					</select>

					<div className="flex items-center justify-end space-x-3 mt-4">
						<button
							type="button"
							onClick={resetForm}
							disabled={submitting}
							className="px-4 py-2 rounded bg-gray-100 text-gray-700"
						>
							Reset
						</button>
						<button
							type="submit"
							disabled={submitting}
							className="px-4 py-2 rounded bg-green-600 text-white font-semibold"
						>
							{submitting ? "Submitting..." : "Submit Feedback"}
						</button>
					</div>
				</div>
			</form>
		</div>
	);
}
