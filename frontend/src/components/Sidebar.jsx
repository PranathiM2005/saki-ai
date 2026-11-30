import { X, MessageSquarePlus, Trash2 } from "lucide-react";
import { DOMAINS, QUICK_PROMPTS } from "../constants/domains";

export default function Sidebar({
  open,
  onClose,
  domain,
  setDomain,
  onQuickPrompt,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
}) {
  return (
    <>
      {open && <div className="saki-sidebar-overlay" onClick={onClose} />}
      <aside
        className={`saki-sidebar md:static md:translate-x-0 md:flex ${
          open ? "open flex" : "hidden md:flex"
        } w-[82%] max-w-[320px] md:w-72 shrink-0 flex-col glass md:border-r md:border-white/5 h-full`}
      >
        <div className="flex items-center justify-between px-4 py-4 md:hidden">
          <span className="font-semibold text-slate-200">Menu</span>
          <button onClick={onClose} aria-label="Close menu" className="p-1.5 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pb-2 overflow-y-auto scrollbar-thin flex-1">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 mt-2">
            Choose a Track
          </p>
          <div className="grid grid-cols-1 gap-2 mb-5">
            {DOMAINS.map((d) => {
              const Icon = d.icon;
              const active = domain === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setDomain(d.id)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all border ${
                    active
                      ? `bg-gradient-to-r ${d.tint} text-white border-transparent shadow-glow`
                      : "border-white/5 text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <Icon size={17} />
                  <span className="font-medium">{d.label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-2">
            Live Demo Scenarios
          </p>
          <div className="flex flex-wrap gap-2 mb-5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q.label}
                onClick={() => onQuickPrompt(q)}
                className="text-xs px-3 py-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20 transition-colors"
              >
                {q.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">History</p>
            <button
              onClick={onNewConversation}
              className="p-1 rounded-md hover:bg-white/10 text-slate-300"
              aria-label="New conversation"
              title="New conversation"
            >
              <MessageSquarePlus size={16} />
            </button>
          </div>
          <div className="space-y-1 pb-4">
            {conversations.length === 0 && (
              <p className="text-xs text-slate-500 italic">No conversations yet.</p>
            )}
            {conversations.map((c) => (
              <div
                key={c.id}
                className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm cursor-pointer ${
                  activeConversationId === c.id ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5"
                }`}
                onClick={() => onSelectConversation(c.id)}
              >
                <span className="truncate">{c.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(c.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10"
                  aria-label="Delete conversation"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
