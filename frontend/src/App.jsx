import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ChatArea from "./components/ChatArea";
import { LANGUAGES, SPEECH_RECOGNITION_SUPPORTED } from "./constants/languages";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { useVoice } from "./hooks/useVoice";

// Empty string = same-origin relative calls ("/api/..."). This is correct
// both when Flask serves the built frontend itself on one port, and in
// `npm run dev` (vite.config.js proxies /api to the backend). Only set
// VITE_API_BASE if the backend genuinely lives on a different origin.
const API_BASE = import.meta.env.VITE_API_BASE || "";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function newConversation() {
  return { id: uid(), title: "New conversation", messages: [] };
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [domain, setDomain] = useState("auto");
  const [language, setLanguage] = useState("en");
  const [handsFree, setHandsFree] = useState(false);
  const [health, setHealth] = useState(null);
  const [micError, setMicError] = useState(null);

  const [conversations, setConversations] = useState([newConversation()]);
  const [activeId, setActiveId] = useState(conversations[0].id);

  const activeConversation = conversations.find((c) => c.id === activeId) || conversations[0];
  const messages = activeConversation.messages;

  const { voiceState, setVoiceState, speak, stopSpeaking } = useVoice();

  const langMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const recognitionLang = SPEECH_RECOGNITION_SUPPORTED.has(langMeta.bcp47)
    ? langMeta.bcp47
    : "en-IN";

  // --- Health polling ---
  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const res = await fetch(`${API_BASE}/api/health`);
        const data = await res.json();
        if (!cancelled) setHealth(data);
      } catch {
        if (!cancelled) setHealth({ status: "offline", ai_connected: false, detail: "Backend unreachable." });
      }
    }
    poll();
    const id = setInterval(poll, 10000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const updateConversation = useCallback((id, updater) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updater(c) } : c))
    );
  }, []);

  const pushMessage = useCallback(
    (convId, msg) => {
      updateConversation(convId, (c) => ({
        messages: [...c.messages, msg],
        title: c.title === "New conversation" && msg.role === "user" ? msg.content.slice(0, 40) : c.title,
      }));
    },
    [updateConversation]
  );

  const sendMessage = useCallback(
    async (text, overrideDomain, overrideLanguage) => {
      const convId = activeId;
      const effDomain = overrideDomain || domain;
      const effLanguage = overrideLanguage || language;

      stopSpeaking();
      const userMsg = { id: uid(), role: "user", content: text, domain: effDomain, language: effLanguage };
      pushMessage(convId, userMsg);
      setVoiceState("thinking");

      const history = (conversations.find((c) => c.id === convId)?.messages || [])
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      try {
        const res = await fetch(`${API_BASE}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, language: effLanguage, domain: effDomain, history }),
        });
        const data = await res.json();

        if (!res.ok) {
          pushMessage(convId, {
            id: uid(),
            role: "assistant",
            content: data.error || "Something went wrong talking to the AI provider.",
            error: true,
            domain: effDomain,
          });
          setVoiceState("idle");
          return;
        }

        const replyMsg = {
          id: uid(),
          role: "assistant",
          content: data.reply,
          domain: data.domain || effDomain,
          language: data.language || effLanguage,
          demoMode: Boolean(data.demo_mode),
        };
        pushMessage(convId, replyMsg);

        const replyBcp47 = (LANGUAGES.find((l) => l.code === replyMsg.language) || langMeta).bcp47;

        speak(
          replyMsg.content,
          replyMsg.language,
          replyBcp47,
          handsFree
            ? () => {
              // Auto-resume listening after Saki finishes speaking
              startListening();
            }
            : undefined
        );
      } catch (err) {
        pushMessage(convId, {
          id: uid(),
          role: "assistant",
          content: "Could not reach the backend. Is the Flask server running on :5000?",
          error: true,
          domain: effDomain,
        });
        setVoiceState("idle");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeId, conversations, domain, language, handsFree, langMeta, pushMessage, setVoiceState, speak, stopSpeaking]
  );

  const handleAutoSend = useCallback(
    (text) => {
      stopListening();
      sendMessage(text);
    },
    // stopListening is stable (the hook returns a useCallback with no dependencies).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sendMessage]
  );

  const {
    isSupported: micSupported,
    isListening,
    interimText,
    error: recognitionError,
    start: startListening,
    stop: stopListening,
  } = useSpeechRecognition({
    bcp47: recognitionLang,
    onAutoSend: handleAutoSend,
    enabled: true,
  });

  useEffect(() => {
    if (isListening) setVoiceState("listening");
    else setVoiceState((current) => (current === "listening" ? "idle" : current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening, setVoiceState]);

  useEffect(() => {
    setMicError(recognitionError);
  }, [recognitionError]);

  const handleManualSend = useCallback(
    (text) => {
      stopListening();
      sendMessage(text);
    },
    [sendMessage, stopListening]
  );

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      startListening();
    }
  };

  const handleQuickPrompt = (q) => {
    stopListening();
    setDomain(q.domain);
    setLanguage(q.language);
    sendMessage(q.text, q.domain, q.language);
  };

  const handleReplay = (text, lang) => {
    const bcp47 = (LANGUAGES.find((l) => l.code === lang) || langMeta).bcp47;
    speak(text, lang || language, bcp47);
  };

  const handleNewConversation = () => {
    const conv = newConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
  };

  const handleDeleteConversation = (id) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fresh = newConversation();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden text-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        domain={domain}
        setDomain={(d) => {
          setDomain(d);
          setSidebarOpen(false);
        }}
        onQuickPrompt={(q) => {
          handleQuickPrompt(q);
          setSidebarOpen(false);
        }}
        conversations={conversations.map((c) => ({ id: c.id, title: c.title }))}
        activeConversationId={activeId}
        onSelectConversation={(id) => {
          setActiveId(id);
          setSidebarOpen(false);
        }}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          health={health}
          language={language}
          setLanguage={setLanguage}
          handsFree={handsFree}
          setHandsFree={(v) => {
            setHandsFree(v);
            if (!v) {
              stopListening();
              stopSpeaking();
            }
          }}
        />
        <ChatArea
          messages={messages}
          onSend={handleManualSend}
          appState={voiceState}
          interimText={interimText}
          isListening={isListening}
          micSupported={micSupported}
          onMicToggle={handleMicToggle}
          micError={micError}
          onReplay={handleReplay}
          handsFree={handsFree}
        />
      </div>
    </div>
  );
}
