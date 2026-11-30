import { Languages } from "lucide-react";
import { LANGUAGES } from "../constants/languages";

export default function LanguageSelector({ value, onChange, compact }) {
  return (
    <div className="relative flex items-center">
      <Languages size={15} className="absolute left-2.5 text-slate-400 pointer-events-none" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-white/5 border border-white/10 rounded-lg pl-8 pr-6 py-1.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-violet-400/60 ${
          compact ? "max-w-[110px] sm:max-w-none" : ""
        }`}
        aria-label="Select language"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="bg-[#0f172a]">
            {l.native} · {l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
