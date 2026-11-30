import { useEffect, useRef, useState } from "react";
import { Send, Mic, Square, AlertTriangle } from "lucide-react";
import MessageBubble from "./MessageBubble";
import VoiceVisualizer from "./VoiceVisualizer";

const STATE_BADGES = {
  idle: { label: "Ready", color: "bg-slate-500/20 text-slate-300 border-slate-400/20" },
  listening: { label: "Listening...", color: "bg-cyan-500/20 text-cyan-200 border-cyan-400/30" },
  thinking: { label: "Thinking...", color: "bg-violet-500/20 text-violet-200 border-violet-400/30" },
  speaking: { label: "Speaking...", color: "bg-indigo-500/20 text-indigo-200 border-indigo-400/30" },
};

export default function ChatArea({
  messages,
  onSend,
  appState, // idle | listening | thinking | speaking
  interimText,
  isListening,
  micSupported,
  onMicToggle,
  micError,
  onReplay,
  handsFree,
}) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const badge = STATE_BADGES[appState] || STATE_BADGES.idle;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, interimText]);

  // Wispr Flow dictation support: the input box auto-focuses on load and
  // again right after sending, so a presenter/judge dictating via the
  // Wispr Flow desktop app (or any OS-level dictation) can speak straight
  // into this box with no extra clicks, in addition to the in-app mic.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft("");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Voice stage */}
      <div className="px-3 sm:px-6 pt-3 sm:pt-4">
        <div className="glass rounded-2xl px-3 sm:px-5 py-3 sm:py-4">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[11px] sm:text-xs px-2.5 py-1 rounded-full border font-medium ${badge.color}`}>
              {badge.label}
            </span>
            {handsFree && (
              <span className="text-[11px] text-violet-300">Hands-Free Mode active</span>
            )}
          </div>
          <VoiceVisualizer
            state={appState}
            micStream={null /* mic stream wired at App level if available */}
          />
          {micError && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertTriangle size={13} /> {micError}
            </p>
          )}
          {!micSupported && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertTriangle size={13} /> Voice recognition is not supported in this browser; use text input instead.
            </p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-3 sm:px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 text-slate-400">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 mb-4 shadow-glow" />
            <h2 className="text-lg font-semibold text-slate-200 mb-1">Just speak. Saki listens.</h2>
            <p className="text-sm max-w-sm">
              Pick a track (Education, Healthcare, Civic Services, Everyday Access), choose a
              language, then tap the mic and pause to send your spoken question — or try a Live
              Demo Scenario from the sidebar. Replies are shown as text and played aloud.
            </p>
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} onReplay={onReplay} />
        ))}
        {interimText && (
          <div className="flex gap-3 flex-row-reverse opacity-60">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-700 shrink-0" />
            <div className="max-w-[85%] sm:max-w-[72%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 glass text-sm italic">
              {interimText}
            </div>
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="px-3 sm:px-6 py-3 glass border-t border-white/5">
        <div className="flex items-end gap-2">
          <button
            onClick={onMicToggle}
            disabled={!micSupported}
            className={`shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border transition-colors ${
              isListening
                ? "bg-rose-500/20 border-rose-400/40 text-rose-300"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            } disabled:opacity-40 disabled:cursor-not-allowed`}
            title={micSupported ? (isListening ? "Stop voice recognition" : "Start voice recognition") : "Speech recognition not supported"}
            aria-label={isListening ? "Stop voice recognition" : "Start voice recognition"}
          >
            {isListening ? <Square size={16} /> : <Mic size={18} />}
          </button>

          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder="Type a question, or tap the mic to ask aloud..."
            className="flex-1 resize-none max-h-32 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-400/60 placeholder:text-slate-500"
          />

          <button
            onClick={submit}
            disabled={!draft.trim()}
            className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-gradient-to-br from-violet-500 to-indigo-500 text-white disabled:opacity-30 disabled:cursor-not-allowed shadow-glow"
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
