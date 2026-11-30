"""
Text-to-speech generation. Tries edge-tts first (better Indian-language
voice quality, no API key needed), falls back to gTTS if edge-tts fails
(e.g. no network egress to Microsoft's endpoint in some sandboxes).
Returns raw MP3 bytes.
"""
import asyncio
import io

# edge-tts voices for our supported languages (BCP-47 -> a good neural voice)
EDGE_VOICE_MAP = {
    "en": "en-IN-NeerjaNeural",
    "kn": "kn-IN-SapnaNeural",
    "hi": "hi-IN-SwaraNeural",
    "ta": "ta-IN-PallaviNeural",
    "te": "te-IN-ShrutiNeural",
    "ml": "ml-IN-SobhanaNeural",
    "bn": "bn-IN-TanishaaNeural",
    "mr": "mr-IN-AarohiNeural",
    "gu": "gu-IN-DhwaniNeural",
    "pa": "pa-IN-ArjunNeural" if False else "hi-IN-SwaraNeural",  # no native pa-IN voice; fallback
    "ur": "ur-PK-UzmaNeural",
    "ne": "ne-NP-HemkalaNeural",
}

# gTTS language codes (subset of our 20 languages that gTTS actually supports)
GTTS_LANG_MAP = {
    "en": "en", "kn": "kn", "hi": "hi", "ta": "ta", "te": "te", "ml": "ml",
    "bn": "bn", "mr": "mr", "gu": "gu", "pa": "pa", "ur": "ur", "ne": "ne",
}

UNSUPPORTED_TTS_FALLBACK_NOTE = (
    "Spoken output for this language is not available from the server TTS "
    "engines yet; the frontend will fall back to the browser's built-in "
    "speech synthesis, if available."
)


def _edge_tts_bytes(text: str, lang_code: str) -> bytes:
    import edge_tts

    voice = EDGE_VOICE_MAP.get(lang_code, "en-IN-NeerjaNeural")

    async def _run():
        communicate = edge_tts.Communicate(text, voice)
        buf = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                buf.write(chunk["data"])
        return buf.getvalue()

    return asyncio.run(_run())


def _gtts_bytes(text: str, lang_code: str) -> bytes:
    from gtts import gTTS

    lang = GTTS_LANG_MAP.get(lang_code, "en")
    tts = gTTS(text=text, lang=lang)
    buf = io.BytesIO()
    tts.write_to_fp(buf)
    return buf.getvalue()


def synthesize_speech(text: str, lang_code: str):
    """Returns (audio_bytes_or_None, engine_used, error_message_or_None)."""
    text = (text or "").strip()
    if not text:
        return None, None, "No text provided for speech synthesis."

    # Truncate extremely long replies to keep TTS latency sane in a demo.
    if len(text) > 1800:
        text = text[:1800] + "..."

    try:
        audio = _edge_tts_bytes(text, lang_code)
        if audio:
            return audio, "edge-tts", None
    except Exception:  # noqa: BLE001
        pass

    try:
        audio = _gtts_bytes(text, lang_code)
        if audio:
            return audio, "gtts", None
    except Exception as exc:  # noqa: BLE001
        return None, None, f"{UNSUPPORTED_TTS_FALLBACK_NOTE} ({exc})"

    return None, None, UNSUPPORTED_TTS_FALLBACK_NOTE
