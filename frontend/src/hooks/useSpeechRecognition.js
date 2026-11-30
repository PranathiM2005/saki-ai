import { useCallback, useEffect, useRef, useState } from "react";

const SILENCE_MS = 1500;

/**
 * Wraps the browser SpeechRecognition API.
 * - onAutoSend(finalText) fires ~1.5s after the user stops speaking.
 * - Exposes isSupported, isListening, interimText, error.
 */
export function useSpeechRecognition({ bcp47, onAutoSend, enabled }) {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const finalBufferRef = useRef("");

  const SpeechRecognitionImpl =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionImpl);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const armSilenceTimer = useCallback(() => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      const text = finalBufferRef.current.trim();
      if (text) {
        onAutoSend?.(text);
      }
      finalBufferRef.current = "";
      setInterimText("");
    }, SILENCE_MS);
  }, [onAutoSend]);

  const stop = useCallback(() => {
    clearSilenceTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      /* no-op */
    }
    setIsListening(false);
  }, []);

  const start = useCallback(() => {
    if (!isSupported) {
      setError("Speech recognition isn't supported in this browser. Use text input instead.");
      return;
    }
    setError(null);
    finalBufferRef.current = "";
    setInterimText("");

    const recognition = new SpeechRecognitionImpl();
    recognition.lang = bcp47 || "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalBufferRef.current += transcript + " ";
        } else {
          interim += transcript;
        }
      }
      setInterimText(interim);
      armSilenceTimer();
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech") return; // common, not fatal
      setError(`Microphone error: ${event.error}. Falling back to text input.`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      // Auto-resume is handled by the caller (useVoice) via `enabled`.
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setError("Could not start the microphone. Check permissions and try again.");
    }
  }, [SpeechRecognitionImpl, armSilenceTimer, bcp47, isSupported]);

  useEffect(() => {
    return () => {
      clearSilenceTimer();
      try {
        recognitionRef.current?.stop();
      } catch {
        /* no-op */
      }
    };
  }, []);

  useEffect(() => {
    if (!enabled) stop();
  }, [enabled, stop]);

  return { isSupported, isListening, interimText, error, start, stop };
}
