import { GraduationCap, HeartPulse, Landmark, Sparkles, Wand2 } from "lucide-react";

// These map to the 4 hackathon tracks (Education / Healthcare / Civic
// Services / Everyday Access), plus Auto-Detect which routes across them.
export const DOMAINS = [
  { id: "auto",      label: "Auto-Detect",     icon: Wand2,          tint: "from-violet-500 to-indigo-500" },
  { id: "education", label: "Education",       icon: GraduationCap,  tint: "from-indigo-500 to-blue-500" },
  { id: "healthcare",label: "Healthcare",      icon: HeartPulse,     tint: "from-rose-500 to-pink-500" },
  { id: "civic",     label: "Civic Services",  icon: Landmark,       tint: "from-cyan-500 to-teal-500" },
  { id: "general",   label: "Everyday Access", icon: Sparkles,       tint: "from-amber-500 to-orange-500" },
];

// Live Demo Scenario Cards — Section 15 scenarios from the blueprint, plus a
// code-switched (Kanglish) example to showcase Wispr's "India Runs on Voice"
// mixed-language handling live during judging.
export const QUICK_PROMPTS = [
  {
    label: "Kannada health check",
    domain: "healthcare",
    language: "kn",
    text: "ನನಗೆ ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದೆ. ನಾನು ಏನು ಮಾಡಬೇಕು?",
  },
  {
    label: "Kanglish code-switch demo",
    domain: "healthcare",
    language: "kn",
    text: "Doctor ge show panna mudiyuma, enakku romba fever irukku, innu headache kooda.",
  },
  {
    label: "Explain cybersecurity",
    domain: "education",
    language: "en",
    text: "Explain cybersecurity in simple words, like I'm a beginner.",
  },
  {
    label: "Karnataka income certificate",
    domain: "civic",
    language: "en",
    text: "What documents do I need to apply for an income certificate in Karnataka?",
  },
  {
    label: "SQL joins with examples",
    domain: "education",
    language: "en",
    text: "Explain SQL joins with examples.",
  },
  {
    label: "Make a weekly budget",
    domain: "general",
    language: "en",
    text: "How can I make a simple weekly budget?",
  },
];
