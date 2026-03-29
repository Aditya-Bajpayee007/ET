import React, { useState } from "react";
import { Upload, FileText, Image, Globe, Download, AlertCircle } from "lucide-react";

// Translations for UI Text
const translations = {
  en: {
    title: "Document Analyser",
    subtitle: "Upload any document or image to get AI-powered analysis and translation.",
    selectFile: "Select Document/Image",
    changeFile: "Change File",
    analyseButton: "Analyse Document",
    analysing: "Analysing...",
    translateTo: "Translate to",
    reportTitle: "Analysis Report",
    summary: "Document Summary",
    keyPoints: "Key Points",
    analysis: "Detailed Analysis",
    translation: "Translation",
    errorSelectFile: "Please select a valid document or image file.",
    errorUpload: "Please upload a document or image.",
    supportedFormats: "Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG",
    originalLanguage: "Original Language",
    translatedContent: "Translated Content",
    downloadAnalysis: "Download Analysis"
  },
  hi: {
    title: "दस्तावेज़ विश्लेषक",
    subtitle: "AI-संचालित विश्लेषण और अनुवाद के लिए कोई भी दस्तावेज़ या छवि अपलोड करें।",
    selectFile: "दस्तावेज़/छवि चुनें",
    changeFile: "फ़ाइल बदलें",
    analyseButton: "दस्तावेज़ का विश्लेषण करें",
    analysing: "विश्लेषण हो रहा है...",
    translateTo: "इसमें अनुवाद करें",
    reportTitle: "विश्लेषण रिपोर्ट",
    summary: "दस्तावेज़ सारांश",
    keyPoints: "मुख्य बिंदु",
    analysis: "विस्तृत विश्लेषण",
    translation: "अनुवाद",
    errorSelectFile: "कृपया एक मान्य दस्तावेज़ या छवि फ़ाइल चुनें।",
    errorUpload: "कृपया एक दस्तावेज़ या छवि अपलोड करें।",
    supportedFormats: "समर्थित प्रारूप: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG",
    originalLanguage: "मूल भाषा",
    translatedContent: "अनुवादित सामग्री",
    downloadAnalysis: "विश्लेषण डाउनलोड करें"
  },
  "en-IN": {
    title: "Document Analyser",
    subtitle: "Koi bhi document ya image upload karke AI analysis aur translation paaiye.",
    selectFile: "Document/Image Choose Karein",
    changeFile: "File Change Karein",
    analyseButton: "Document Analyse Karein",
    analysing: "Analyse ho raha hai...",
    translateTo: "Translate karein",
    reportTitle: "Analysis Report",
    summary: "Document Summary",
    keyPoints: "Important Points",
    analysis: "Detailed Analysis",
    translation: "Translation",
    errorSelectFile: "Kripya ek valid document ya image file chunein.",
    errorUpload: "Kripya ek document ya image upload karein.",
    supportedFormats: "Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG",
    originalLanguage: "Original Language",
    translatedContent: "Translated Content",
    downloadAnalysis: "Analysis Download Karein"
  },
  bn: {
    title: "নথি বিশ্লেষক",
    subtitle: "AI-চালিত বিশ্লেষণ এবং অনুবাদের জন্য যেকোনো নথি বা ছবি আপলোড করুন।",
    selectFile: "নথি/ছবি নির্বাচন করুন",
    changeFile: "ফাইল পরিবর্তন করুন",
    analyseButton: "নথি বিশ্লেষণ করুন",
    analysing: "বিশ্লেষণ করা হচ্ছে...",
    translateTo: "অনুবাদ করুন",
    reportTitle: "বিশ্লেষণ প্রতিবেদন",
    summary: "নথির সারসংক্ষেপ",
    keyPoints: "মুখ্য বিষয়",
    analysis: "বিস্তারিত বিশ্লেষণ",
    translation: "অনুবাদ",
    errorSelectFile: "অনুগ্রহ করে একটি বৈধ নথি বা ছবি ফাইল নির্বাচন করুন।",
    errorUpload: "অনুগ্রহ করে একটি নথি বা ছবি আপলোড করুন।",
    supportedFormats: "সমর্থিত ফরম্যাট: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG",
    originalLanguage: "মূল ভাষা",
    translatedContent: "অনুবাদিত বিষয়বস্তু",
    downloadAnalysis: "বিশ্লেষণ ডাউনলোড করুন"
  },
  ta: {
    title: "ஆவண பகுப்பாய்வி",
    subtitle: "AI-இயங்கும் பகுப்பாய்வு மற்றும் மொழிபெயர்ப்புக்காக எந்த ஆவணம் அல்லது படத்தையும் பதிவேற்றவும்.",
    selectFile: "ஆவணம்/படத்தைத் தேர்ந்தெடுக்கவும்",
    changeFile: "கோப்பை மாற்றவும்",
    analyseButton: "ஆவணத்தை பகுப்பாய்வு செய்யவும்",
    analysing: "பகுப்பாய்வு செய்யப்படுகிறது...",
    translateTo: "மொழிபெயர்க்கவும்",
    reportTitle: "பகுப்பாய்வு அறிக்கை",
    summary: "ஆவண சுருக்கம்",
    keyPoints: "முக்கிய புள்ளிகள்",
    analysis: "விரிவான பகுப்பாய்வு",
    translation: "மொழிபெயர்ப்பு",
    errorSelectFile: "தயவுசெய்து சரியான ஆவணம் அல்லது படக் கோப்பைத் தேர்ந்தெடுக்கவும்.",
    errorUpload: "தயவுசெய்து ஆவணம் அல்லது படத்தைப் பதிவேற்றவும்.",
    supportedFormats: "ஆதரிக்கப்படும் வடிவங்கள்: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG",
    originalLanguage: "அசல் மொழி",
    translatedContent: "மொழிபெயர்க்கப்பட்ட உள்ளடக்கம்",
    downloadAnalysis: "பகுப்பாய்வு பதிவிறக்கவும்"
  }
};

const languageOptions = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी (Hindi)" },
  { code: "bn", name: "বাংলা (Bengali)" },
  { code: "ta", name: "தமிழ் (Tamil)" },
  { code: "te", name: "తెలుగు (Telugu)" },
  { code: "mr", name: "मराठी (Marathi)" },
  { code: "gu", name: "ગુજરાતી (Gujarati)" },
  { code: "kn", name: "ಕನ್ನಡ (Kannada)" },
  { code: "ml", name: "മലയാളം (Malayalam)" },
  { code: "pa", name: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "or", name: "ଓଡ଼ିଆ (Odia)" },
  { code: "as", name: "অসমীয়া (Assamese)" },
  { code: "ur", name: "اردو (Urdu)" },
  { code: "ne", name: "नेपाली (Nepali)" }
];

// Loading spinner component
const Loader = () => (
  <div className="flex items-center justify-center">
    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
  </div>
);

const DocumentAnalyser = () => {
  // State management
  const [language, setLanguage] = useState("en");
  const [translateTo, setTranslateTo] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Get current translation texts based on language state
  const T = translations[language];

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/png',
        'image/jpeg',
        'image/jpg'
      ];
      
      if (validTypes.includes(file.type) || file.name.toLowerCase().match(/\.(pdf|doc|docx|txt|png|jpg|jpeg)$/)) {
        setSelectedFile(file);
        setAnalysis(null);
        setError("");
        
        // Create preview for images
        if (file.type.startsWith("image/")) {
          setPreviewUrl(URL.createObjectURL(file));
        } else {
          setPreviewUrl(null);
        }
      } else {
        setSelectedFile(null);
        setPreviewUrl(null);
        setError(T.errorSelectFile);
      }
    }
  };

  // Convert file to base64
  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  // Handle document analysis
  const handleAnalyse = async () => {
    if (!selectedFile) {
      setError(T.errorUpload);
      return;
    }

    setLoading(true);
    setAnalysis(null);
    setError("");

    try {
      const API_KEY = "AIzaSyDMTLscgVrog-T7IqwfWVXaMH-YSAg5KkE";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

      let requestBody;

      if (selectedFile.type.startsWith("image/")) {
        // Handle image files
        const base64Image = await toBase64(selectedFile);
        const imagePart = base64Image.split(",")[1];
        const mimeType = selectedFile.type;

        const languageMap = {
          en: "English",
          hi: "Hindi",
          "en-IN": "Hinglish",
          bn: "Bengali",
          ta: "Tamil"
        };

        const targetLanguage = translateTo ? languageOptions.find(l => l.code === translateTo)?.name || translateTo : languageMap[language];

        const prompt = `
          Analyze this document image thoroughly. Extract and understand all the text content.
          Provide a comprehensive analysis in ${targetLanguage} language.
          
          Respond with a JSON object in this exact format:
          {
            "originalLanguage": "detected language of the document",
            "summary": "A comprehensive summary of the document content",
            "keyPoints": ["List of 5-8 key points from the document"],
            "detailedAnalysis": "Detailed analysis explaining the document's purpose, importance, and implications",
            "translatedContent": "If translation requested, provide full translated text here, otherwise provide extracted text",
            "documentType": "Type of document (e.g., legal, agricultural guide, certificate, etc.)",
            "recommendations": ["List of actionable recommendations based on the document content"]
          }
        `;

        requestBody = {
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: imagePart } }
            ]
          }],
          generationConfig: { responseMimeType: "application/json" }
        };
      } else {
        // Handle text documents
        const text = await selectedFile.text();
        
        const languageMap = {
          en: "English",
          hi: "Hindi",
          "en-IN": "Hinglish",
          bn: "Bengali",
          ta: "Tamil"
        };

        const targetLanguage = translateTo ? languageOptions.find(l => l.code === translateTo)?.name || translateTo : languageMap[language];

        const prompt = `
          Analyze this document content thoroughly: "${text}"
          
          Provide a comprehensive analysis in ${targetLanguage} language.
          
          Respond with a JSON object in this exact format:
          {
            "originalLanguage": "detected language of the document",
            "summary": "A comprehensive summary of the document content",
            "keyPoints": ["List of 5-8 key points from the document"],
            "detailedAnalysis": "Detailed analysis explaining the document's purpose, importance, and implications",
            "translatedContent": "${translateTo ? 'Full translation of the document content' : 'Original content formatted clearly'}",
            "documentType": "Type of document (e.g., legal, agricultural guide, certificate, etc.)",
            "recommendations": ["List of actionable recommendations based on the document content"]
          }
        `;

        requestBody = {
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: { responseMimeType: "application/json" }
        };
      }

      // Make API request
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message ?? "An unknown error occurred.");
      }

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      const parsedAnalysis = JSON.parse(responseText);
      setAnalysis(parsedAnalysis);
    } catch (err) {
      console.error(err);
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  // Download analysis as text file
  const downloadAnalysis = () => {
    if (!analysis) return;
    
    const content = `
Document Analysis Report
========================

Document Type: ${analysis.documentType}
Original Language: ${analysis.originalLanguage}

SUMMARY
-------
${analysis.summary}

KEY POINTS
----------
${analysis.keyPoints.map((point, index) => `${index + 1}. ${point}`).join('\n')}

DETAILED ANALYSIS
-----------------
${analysis.detailedAnalysis}

${translateTo ? 'TRANSLATED CONTENT' : 'DOCUMENT CONTENT'}
${translateTo ? '-------------------' : '----------------'}
${analysis.translatedContent}

RECOMMENDATIONS
---------------
${analysis.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}

Generated by KisanMitra Document Analyser
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `document-analysis-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Analysis report component
  const AnalysisReport = ({ report }) => {
    if (!report) return null;

    return (
      <div className="bg-white rounded-xl shadow-lg p-6 mt-6 border border-green-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FileText className="text-green-600" size={24} />
            {T.reportTitle}
          </h2>
          <button
            onClick={downloadAnalysis}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
          >
            <Download size={16} />
            {T.downloadAnalysis}
          </button>
        </div>

        <div className="grid gap-6">
          {/* Document Info */}
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="font-semibold text-green-800">Document Type:</span>
                <p className="text-green-700">{report.documentType}</p>
              </div>
              <div>
                <span className="font-semibold text-green-800">{T.originalLanguage}:</span>
                <p className="text-green-700">{report.originalLanguage}</p>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h3 className="font-semibold text-gray-800 mb-3 text-lg">{T.summary}</h3>
            <p className="text-gray-700 leading-relaxed">{report.summary}</p>
          </div>

          {/* Key Points */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-3 text-lg">{T.keyPoints}</h3>
            <ul className="space-y-2">
              {report.keyPoints.map((point, index) => (
                <li key={index} className="text-blue-700 flex items-start gap-2">
                  <span className="font-semibold text-blue-600 mt-1">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Detailed Analysis */}
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-3 text-lg">{T.analysis}</h3>
            <p className="text-purple-700 leading-relaxed whitespace-pre-wrap">{report.detailedAnalysis}</p>
          </div>

          {/* Recommendations */}
          {report.recommendations && report.recommendations.length > 0 && (
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <h3 className="font-semibold text-yellow-800 mb-3 text-lg">Recommendations</h3>
              <ul className="space-y-2">
                {report.recommendations.map((rec, index) => (
                  <li key={index} className="text-yellow-700 flex items-start gap-2">
                    <span className="font-semibold text-yellow-600 mt-1">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Translation */}
          {translateTo && (
            <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
              <h3 className="font-semibold text-indigo-800 mb-3 text-lg flex items-center gap-2">
                <Globe size={20} />
                {T.translatedContent}
              </h3>
              <div className="bg-white rounded-lg p-4 border border-indigo-100">
                <p className="text-indigo-700 leading-relaxed whitespace-pre-wrap">{report.translatedContent}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-green-100">
          {/* Language Selector */}
          <div className="bg-green-600 px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="text-white">
                <h1 className="text-2xl font-bold">{T.title}</h1>
                <p className="text-green-100 mt-1">{T.subtitle}</p>
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-white text-gray-800 px-3 py-2 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-300"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="en-IN">Hinglish</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6">
            {/* Translation Language Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Globe size={16} />
                {T.translateTo} (Optional)
              </label>
              <select
                value={translateTo}
                onChange={(e) => setTranslateTo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">No Translation</option>
                {languageOptions.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Upload Section */}
            <div className="mb-6">
              <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-green-300 border-dashed rounded-lg cursor-pointer bg-green-50 hover:bg-green-100 transition-colors duration-200">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-2 text-green-600" />
                  <p className="mb-2 text-sm text-green-600 font-semibold">
                    {selectedFile ? T.changeFile : T.selectFile}
                  </p>
                  <p className="text-xs text-green-500">{T.supportedFormats}</p>
                </div>
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </label>
              
              {selectedFile && (
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  {selectedFile.type.startsWith("image/") ? (
                    <Image size={16} className="text-blue-500" />
                  ) : (
                    <FileText size={16} className="text-green-500" />
                  )}
                  <span className="font-medium">{selectedFile.name}</span>
                  <span className="text-gray-400">({Math.round(selectedFile.size / 1024)} KB)</span>
                </div>
              )}
            </div>

            {/* Image Preview */}
            {previewUrl && (
              <div className="mb-6">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Preview:</h3>
                  <img 
                    src={previewUrl} 
                    alt="Document preview" 
                    className="max-h-64 max-w-full object-contain mx-auto rounded-lg shadow-sm"
                  />
                </div>
              </div>
            )}

            {/* Analyse Button */}
            <button
              onClick={handleAnalyse}
              disabled={loading || !selectedFile}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader />
                  <span>{T.analysing}</span>
                </>
              ) : (
                <>
                  <FileText size={20} />
                  <span>{T.analyseButton}</span>
                </>
              )}
            </button>

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
                <AlertCircle className="text-red-500" size={20} />
                <span className="text-red-700">{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Analysis Report */}
        {analysis && <AnalysisReport report={analysis} />}
      </div>
    </div>
  );
};

export default DocumentAnalyser;