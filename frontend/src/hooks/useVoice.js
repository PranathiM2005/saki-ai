import { useCallback, useRef, useState } from "react";

// Empty string = same-origin relative calls ("/api/..."). This is correct
// both when Flask serves the built frontend itself on one port, and in
// `npm run dev` (vite.config.js proxies /api to the backend). Only set
// VITE_API_BASE if the backend genuinely lives on a different origin.
const API_BASE = import.meta.env.VITE_API_BASE || "";

/**
 * Handles speaking AI replies aloud:
 * 1. Tries the backend /api/tts (edge-tts / gTTS mp3).
 * 2. Falls back to the browser's built-in speechSynthesis if that fails.
 * Exposes `speak(text, languageCode, onDone)` and `voiceState`
 * ("idle" | "listening" | "thinking" | "speaking").
 */
export function useVoice() {
  const [voiceState, setVoiceState] = useState("idle");
  const audioRef = useRef(null);

  const speakWithBrowser = useCallback((text, bcp47, onDone) => {
    if (!("speechSynthesis" in window)) {
      onDone?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47 || "en-IN";
    utterance.onend = () => onDone?.();
    utterance.onerror = () => onDone?.();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(
    async (text, languageCode, bcp47, onDone) => {
      setVoiceState("speaking");
      try {
        const res = await fetch(`${API_BASE}/api/tts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, language: languageCode }),
        });
        if (!res.ok) throw new Error("tts-failed");

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          setVoiceState("idle");
          onDone?.();
        };
        audio.onerror = () => {
          speakWithBrowser(text, bcp47, () => {
            setVoiceState("idle");
            onDone?.();
          });
        };
        await audio.play();
      } catch {
        speakWithBrowser(text, bcp47, () => {
          setVoiceState("idle");
          onDone?.();
        });
      }
    },
    [speakWithBrowser]
  );

  const stopSpeaking = useCallback(() => {
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setVoiceState("idle");
  }, []);

  return { voiceState, setVoiceState, speak, stopSpeaking };
}
