import { Menu, Radio, Mic, MicOff } from "lucide-react";
import LanguageSelector from "./LanguageSelector";

export default function Header({
  onMenuClick,
  health,
  language,
  setLanguage,
  handsFree,
  setHandsFree,
}) {
  const connected = health?.ai_connected;

  return (
    <header className="glass border-b border-white/5 px-3 sm:px-5 py-2.5 flex items-center gap-2 sm:gap-4 shrink-0">
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 -ml-1 rounded-lg hover:bg-white/10"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 shrink-0 shadow-glow" />
        <div className="min-w-0">
          <h1 className="font-semibold text-sm sm:text-base leading-tight truncate">Saki AI</h1>
          <p className="hidden sm:block text-[11px] text-slate-400 leading-tight truncate">
            One AI. Many Languages. Every Day.
          </p>
        </div>
        <span className="hidden lg:inline-flex ml-2 text-[10px] font-medium tracking-wide px-2 py-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 text-cyan-200 shrink-0">
          India Runs on Voice
        </span>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
        <div
          className={`hidden xs:flex items-center gap-1.5 text-[11px] sm:text-xs px-2 sm:px-2.5 py-1 rounded-full border ${
            connected
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-400/30 bg-rose-500/10 text-rose-300"
          }`}
          title={health?.detail || (connected ? `${health?.provider} / ${health?.model}` : "No GEMINI_API_KEY/OPENAI_API_KEY set — running in Demo Mode with scripted answers for the Live Demo Scenarios")}
        >
          <Radio size={12} className={connected ? "" : "opacity-60"} />
          <span className="hidden sm:inline">{connected ? "AI Connected" : "Demo Mode"}</span>
        </div>

        <LanguageSelector value={language} onChange={setLanguage} compact />

        <button
          onClick={() => setHandsFree(!handsFree)}
          className={`flex items-center gap-1.5 text-xs px-2.5 sm:px-3 py-1.5 rounded-full border transition-colors ${
            handsFree
              ? "border-violet-400/40 bg-violet-500/20 text-violet-200"
              : "border-white/10 text-slate-300 hover:bg-white/5"
          }`}
          title="Toggle Hands-Free continuous voice mode"
        >
          {handsFree ? <Mic size={14} /> : <MicOff size={14} />}
          <span className="hidden sm:inline">Hands-Free</span>
        </button>
      </div>
    </header>
  );
}
