// code: Flask backend language key, bcp47: for SpeechRecognition / speechSynthesis
export const LANGUAGES = [
  { code: "en",  bcp47: "en-IN", native: "English",  label: "English" },
  { code: "kn",  bcp47: "kn-IN", native: "ಕನ್ನಡ",     label: "Kannada" },
  { code: "hi",  bcp47: "hi-IN", native: "हिन्दी",     label: "Hindi" },
  { code: "ta",  bcp47: "ta-IN", native: "தமிழ்",      label: "Tamil" },
  { code: "te",  bcp47: "te-IN", native: "తెలుగు",     label: "Telugu" },
  { code: "ml",  bcp47: "ml-IN", native: "മലയാളം",    label: "Malayalam" },
  { code: "bn",  bcp47: "bn-IN", native: "বাংলা",      label: "Bengali" },
  { code: "mr",  bcp47: "mr-IN", native: "मराठी",      label: "Marathi" },
  { code: "gu",  bcp47: "gu-IN", native: "ગુજરાતી",   label: "Gujarati" },
  { code: "pa",  bcp47: "pa-IN", native: "ਪੰਜਾਬੀ",     label: "Punjabi" },
  { code: "or",  bcp47: "or-IN", native: "ଓଡ଼ିଆ",       label: "Odia" },
  { code: "as",  bcp47: "as-IN", native: "অসমীয়া",    label: "Assamese" },
  { code: "ur",  bcp47: "ur-IN", native: "اردو",       label: "Urdu" },
  { code: "sa",  bcp47: "sa-IN", native: "संस्कृतम्",  label: "Sanskrit" },
  { code: "kok", bcp47: "kok-IN", native: "कोंकणी",    label: "Konkani" },
  { code: "mni", bcp47: "mni-IN", native: "মণিপুরী",  label: "Manipuri" },
  { code: "ne",  bcp47: "ne-NP", native: "नेपाली",     label: "Nepali" },
  { code: "ks",  bcp47: "ks-IN", native: "کٲشُر",      label: "Kashmiri" },
  { code: "sd",  bcp47: "sd-IN", native: "سنڌي",       label: "Sindhi" },
  { code: "brx", bcp47: "brx-IN", native: "बर'/बड़ो",  label: "Bodo" },
];

// Browser SpeechRecognition only reliably supports a subset of these in
// Chrome today. We still let the user pick any of the 20 for AI chat +
// response language; for mic input we fall back to the closest supported
// BCP-47 code (usually works, or the engine tries its best) and warn the
// user if recognition fails to start.
export const SPEECH_RECOGNITION_SUPPORTED = new Set([
  "en-IN", "hi-IN", "kn-IN", "ta-IN", "te-IN", "ml-IN", "bn-IN", "mr-IN",
  "gu-IN", "pa-IN", "ur-IN", "ne-NP",
]);
