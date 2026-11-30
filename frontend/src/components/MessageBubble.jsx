import { useState } from "react";
import { Copy, Check, Volume2, User, Bot } from "lucide-react";
import { renderMarkdown } from "../utils/markdown";
import { DOMAINS } from "../constants/domains";

export default function MessageBubble({ message, onReplay }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const domainMeta = DOMAINS.find((d) => d.id === message.domain);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be unavailable; ignore */
    }
  };

  return (
    <div className={`flex gap-2.5 sm:gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? "bg-slate-700" : "bg-gradient-to-br from-violet-500 to-cyan-400"
        }`}
      >
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      <div className={`max-w-[85%] sm:max-w-[72%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        {!isUser && (domainMeta || message.demoMode) && (
          <div className="flex items-center gap-1.5 mb-1">
            {domainMeta && (
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r ${domainMeta.tint} text-white/90 font-medium w-fit`}
              >
                {domainMeta.label}
              </span>
            )}
            {message.demoMode && (
              <span
                className="text-[10px] px-2 py-0.5 rounded-full border border-amber-400/40 bg-amber-500/10 text-amber-300 font-medium w-fit"
                title="No AI key connected — this is a pre-written demo answer, not a live model response."
              >
                Demo answer · no AI key
              </span>
            )}
          </div>
        )}
        <div
          className={`rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm leading-relaxed glass ${
            isUser ? "rounded-tr-sm" : "rounded-tl-sm"
          }`}
        >
          {message.error ? (
            <p className="text-rose-300">{message.content}</p>
          ) : (
            <div
              className="msg-content"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
            />
          )}
        </div>

        {!isUser && !message.error && message.content && (
          <div className="flex gap-1.5 mt-1.5">
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-md hover:bg-white/10 text-slate-400"
              title="Copy"
              aria-label="Copy message"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
            </button>
            <button
              onClick={() => onReplay(message.content, message.language)}
              className="p-1.5 rounded-md hover:bg-white/10 text-slate-400"
              title="Replay audio"
              aria-label="Replay audio"
            >
              <Volume2 size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
