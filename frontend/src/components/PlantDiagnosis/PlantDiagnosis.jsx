import React, { useState } from "react";
import "./PlantDiagnosis.css";

// Translations for UI Text
const translations = {
  en: {
    title: "Plant Health Diagnosis",
    subtitle: "Upload a clear photo of your plant's affected area.",
    selectImage: "Select Image",
    changeImage: "Change Image",
    diagnoseButton: "Diagnose Plant",
    diagnosing: "Diagnosing...",
    reportTitle: "Diagnosis Report",
    disease: "Disease",
    confidence: "Confidence",
    details: "Diagnosis Details",
    symptoms: "Symptoms Observed",
    treatment: "Recommended Treatment",
    prevention: "Prevention Plan",
    errorSelectFile: "Please select a valid image file.",
    errorUpload: "Please upload a photo of the plant.",
  },
  hi: {
    title: "पौधा स्वास्थ्य निदान",
    subtitle: "अपने पौधे के प्रभावित क्षेत्र की एक स्पष्ट तस्वीर अपलोड करें।",
    selectImage: "छवि चुनें",
    changeImage: "छवि बदलें",
    diagnoseButton: "पौधे का निदान करें",
    diagnosing: "निदान हो रहा है...",
    reportTitle: "निदान रिपोर्ट",
    disease: "रोग",
    confidence: "आत्मविश्वास",
    details: "निदान विवरण",
    symptoms: "देखे गए लक्षण",
    treatment: "अनुशंसित उपचार",
    prevention: "रोकथाम की योजना",
    errorSelectFile: "कृपया एक मान्य छवि फ़ाइल चुनें।",
    errorUpload: "कृपया पौधे की एक तस्वीर अपलोड करें।",
  },
  "en-IN": {
    // Hinglish
    title: "Plant Health Ki Jaanch",
    subtitle: "Apne plant ke bimar hisse ka saaf photo upload karein.",
    selectImage: "Photo Chunein",
    changeImage: "Photo Badlein",
    diagnoseButton: "Plant Ki Jaanch Karein",
    diagnosing: "Jaanch ho rahi hai...",
    reportTitle: "Jaanch Ki Report",
    disease: "Bimari",
    confidence: "Bharosa",
    details: "Jaanch ka Vivaran",
    symptoms: "Lakshan jo dikhe",
    treatment: "Ilaaj ke Tarike",
    prevention: "Bachaav ke Upay",
    errorSelectFile: "Kripya ek sahi image file chunein.",
    errorUpload: "Kripya plant ka ek photo upload karein.",
  },
  bn: {
    // Bengali
    title: "উদ্ভিদ স্বাস্থ্য নির্ণয়",
    subtitle: "আপনার উদ্ভিদের ক্ষতিগ্রস্ত এলাকার একটি পরিষ্কার ছবি আপলোড করুন।",
    selectImage: "ছবি নির্বাচন করুন",
    changeImage: "ছবি পরিবর্তন করুন",
    diagnoseButton: "উদ্ভিদ নির্ণয় করুন",
    diagnosing: "নির্ণয় করা হচ্ছে...",
    reportTitle: "নির্ণয় প্রতিবেদন",
    disease: "রোগ",
    confidence: "আত্মবিশ্বাস",
    details: "নির্ণয়ের বিবরণ",
    symptoms: "পর্যবেক্ষণ করা লক্ষণ",
    treatment: "প্রস্তাবিত চিকিৎসা",
    prevention: "প্রতিরোধ পরিকল্পনা",
    errorSelectFile: "অনুগ্রহ করে একটি বৈধ ছবি ফাইল নির্বাচন করুন।",
    errorUpload: "অনুগ্রহ করে উদ্ভিদের একটি ছবি আপলোড করুন।",
  },
  ta: {
    // Tamil
    title: "தாவர சுகாதார निदानம்",
    subtitle:
      "உங்கள் தாவரத்தின் பாதிக்கப்பட்ட பகுதியின் தெளிவான புகைப்படத்தைப் பதிவேற்றவும்.",
    selectImage: "படத்தைத் தேர்ந்தெடுக்கவும்",
    changeImage: "படத்தை மாற்றவும்",
    diagnoseButton: "தாவரத்தைக் கண்டறியவும்",
    diagnosing: "கண்டறியப்படுகிறது...",
    reportTitle: "நோய் கண்டறிதல் அறிக்கை",
    disease: "நோய்",
    confidence: "நம்பிக்கை",
    details: "நோய் கண்டறிதல் விவரங்கள்",
    symptoms: "காணப்பட்ட அறிகுறிகள்",
    treatment: "பரிந்துரைக்கப்பட்ட சிகிச்சை",
    prevention: "தடுப்புத் திட்டம்",
    errorSelectFile: "சரியான படக் கோப்பைத் தேர்ந்தெடுக்கவும்.",
    errorUpload: "தயவுசெய்து தாவரத்தின் புகைப்படத்தைப் பதிவேற்றவும்.",
  },
};

// Loading spinner component
const Loader = () => <div className="loader"></div>;

const PlantDiagnosis = () => {
  // State management
  const [language, setLanguage] = useState("en");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [diagnosis, setDiagnosis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Get current translation texts based on language state
  const T = translations[language];

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setDiagnosis(null);
      setError("");
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setSelectedFile(null);
      setPreviewUrl(null);
      setError(T.errorSelectFile);
    }
  };

  // Handle diagnosis request
  const handleDiagnose = async () => {
    if (!selectedFile) {
      setError(T.errorUpload);
      return;
    }

    setLoading(true);
    setDiagnosis(null);
    setError("");

    try {
      // Convert file to base64
      const toBase64 = (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        });

      const base64Image = await toBase64(selectedFile);
      const imagePart = base64Image.split(",")[1];
      const mimeType = selectedFile.type;

      // IMPORTANT: Replace with your actual API key
      const API_KEY = "AIzaSyBbOOy3bQB-5VJm2yXd5JtvAoWL7CRI5j0";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

      // Map language codes to full names for the AI
      const languageMap = {
        en: "English",
        hi: "Hindi",
        "en-IN": "Hinglish (a mix of Hindi and English)",
        bn: "Bengali",
        ta: "Tamil",
      };

      // Construct the prompt with language instruction
      const prompt = `
        Analyze the plant in this image. Identify any diseases or pests.
        Provide a detailed diagnosis. Respond ONLY with a JSON object.
        IMPORTANT: The entire JSON response, including all keys and values, must be in the ${languageMap[language]} language.
        The JSON format must be:
        {
          "diseaseName": "Name of the disease or 'Healthy'",
          "confidence": "High | Medium | Low",
          "symptoms": ["List of observed symptoms"],
          "diagnosisDetails": "A detailed paragraph explaining the diagnosis.",
          "treatment": ["List of recommended treatment steps"],
          "prevention": ["List of preventative measures"]
        }
      `;

      const requestBody = {
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: imagePart } },
            ],
          },
        ],
        generationConfig: { responseMimeType: "application/json" },
      };

      // Make API request
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(
          errData?.error?.message ?? "An unknown error occurred."
        );
      }

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      const parsedDiagnosis = JSON.parse(responseText);
      setDiagnosis(parsedDiagnosis);
    } catch (err) {
      console.error(err);
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Diagnosis report component
  const DiagnosisReport = ({ report }) => {
    if (!report) return null;

    return (
      <div className="diagnosis-report">
        <h2>{T.reportTitle}</h2>

        <div className="report-section">
          <h3>{report.disease ? T.disease : Object.keys(report)[0]}</h3>
          <p className="disease-info">
            <strong>{report.diseaseName}</strong> ({T.confidence}:{" "}
            {report.confidence || "N/A"})
          </p>
        </div>

        <div className="report-section">
          <h3>{T.details}</h3>
          <p>{report.diagnosisDetails}</p>
        </div>

        <div className="report-section">
          <h3>{T.symptoms}</h3>
          <ul>
            {report.symptoms.map((symptom, index) => (
              <li key={index}>{symptom}</li>
            ))}
          </ul>
        </div>

        <div className="report-section">
          <h3>{T.treatment}</h3>
          <ul>
            {report.treatment.map((treatment, index) => (
              <li key={index}>{treatment}</li>
            ))}
          </ul>
        </div>

        <div className="report-section">
          <h3>{T.prevention}</h3>
          <ul>
            {report.prevention.map((prevention, index) => (
              <li key={index}>{prevention}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div className="plant-diagnosis-container">
      {/* KisanMitra Header */}
      <div className="KisanMitra-header">
        <div className="KisanMitra-logo">
          <div className="logo-icon">🌱</div>
          KisanMitra
        </div>
        <p className="KisanMitra-tagline">
          AI-powered plant identification, disease analysis, and farming
          insights.
        </p>
      </div>

      {/* Main Card */}
      <div className="card">
        {/* Language Selector */}
        <div className="language-selector-wrapper">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="language-selector"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="en-IN">Hinglish</option>
            <option value="bn">বাংলা (Bengali)</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </div>

        {/* Card Header */}
        <header className="card-header">
          <h1>{T.title}</h1>
          <p>{T.subtitle}</p>
        </header>

        {/* Card Body */}
        <div className="card-body">
          {/* Upload Section */}
          <div className="upload-section">
            <label htmlFor="file-upload" className="custom-file-upload">
              {selectedFile ? T.changeImage : T.selectImage}
            </label>
            <input
              id="file-upload"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={loading}
            />
            {selectedFile && (
              <span className="file-name">{selectedFile.name}</span>
            )}
          </div>

          {/* Image Preview */}
          {previewUrl && (
            <div className="image-preview">
              <img src={previewUrl} alt="Plant preview" />
            </div>
          )}

          {/* Diagnose Button */}
          <button
            onClick={handleDiagnose}
            disabled={loading || !selectedFile}
            className="diagnose-button"
          >
            {loading ? <Loader /> : T.diagnoseButton}
          </button>

          {/* Error Message */}
          {error && <div className="error-message">{error}</div>}
        </div>
      </div>

      {/* Diagnosis Report */}
      {diagnosis && <DiagnosisReport report={diagnosis} />}
    </div>
  );
};

export default PlantDiagnosis;
