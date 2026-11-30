import os
import io
import traceback

from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

from services import ai_service
from services.domain_prompts import get_system_prompt, quick_keyword_hint, LANGUAGE_NAMES
from services.tts_service import synthesize_speech
from services.demo_fallback import get_demo_reply

load_dotenv()

# Single-port mode: the Docker image copies the built React app (vite
# build output) in here. When present, Flask serves it directly so the
# whole product — UI + API — is reachable on ONE port. When absent (e.g.
# running `python app.py` directly during frontend development, with the
# frontend on its own `npm run dev` / :5173), "/" instead shows a small
# JSON status page so it's obvious the backend is up without a 404/crash.
FRONTEND_DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
FRONTEND_INDEX = os.path.join(FRONTEND_DIST, "index.html")

# static_folder=None disables Flask's own auto-registered static route,
# which would otherwise silently conflict with our catch-all route below.
app = Flask(__name__, static_folder=None)

# Same-origin requests (single-port mode) never hit CORS at all; these
# origins only matter if you run the frontend dev server separately.
CORS(app, resources={r"/api/*": {"origins": [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]}})


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_app(path):
    if not os.path.isfile(FRONTEND_INDEX):
        return jsonify({
            "service": "Saki AI backend",
            "note": (
                "No built frontend found in backend/static. Either run the frontend "
                "separately (cd frontend && npm run dev, then open http://localhost:5173), "
                "or use the single-port Docker image, which bundles the built frontend here "
                "automatically."
            ),
            "routes": ["/api/health", "/api/chat (POST)", "/api/tts (POST)"],
        })

    candidate = os.path.join(FRONTEND_DIST, path) if path else None
    if candidate and os.path.isfile(candidate):
        return send_from_directory(FRONTEND_DIST, path)
    return send_from_directory(FRONTEND_DIST, "index.html")


@app.get("/api/health")
def health():
    ok, provider, model, detail = ai_service.ping_provider()
    return jsonify({
        "status": "online",
        "ai_connected": bool(ok),
        "provider": provider,
        "model": model,
        "detail": detail,  # None when healthy; a real error string otherwise
    }), 200


@app.post("/api/chat")
def chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    language = (data.get("language") or "en").strip()
    domain = (data.get("domain") or "auto").strip().lower()
    history = data.get("history") or []

    if not message:
        return jsonify({"error": "`message` is required."}), 400

    if language not in LANGUAGE_NAMES:
        language = "en"

    system_prompt = get_system_prompt(domain, language)
    detected_hint = quick_keyword_hint(message) if domain == "auto" else domain

    # DEMO MODE: no provider configured at all -> still answer, using the
    # scripted (clearly labeled) demo responses, instead of erroring out.
    # This is what lets `docker compose up --build` work for a judge with
    # zero API keys set anywhere.
    provider_name, _, _ = ai_service.get_active_provider()
    if provider_name is None:
        demo_domain = domain if domain != "auto" else detected_hint
        demo = get_demo_reply(message, demo_domain)
        return jsonify({
            "reply": demo["reply"],
            "domain": demo["domain"],
            "language": demo["language"],
            "provider": "demo",
            "model": None,
            "demo_mode": True,
        })

    try:
        reply_text, provider, model = ai_service.generate_reply(
            message=message,
            system_prompt=system_prompt,
            history=history,
        )
    except RuntimeError as exc:
        return jsonify({
            "error": str(exc),
            "hint": "Set GEMINI_API_KEY or OPENAI_API_KEY in .env and restart the server.",
        }), 503
    except Exception as exc:  # noqa: BLE001
        traceback.print_exc()
        return jsonify({"error": f"AI provider request failed: {exc}"}), 502

    return jsonify({
        "reply": reply_text,
        "domain": domain if domain != "auto" else detected_hint,
        "language": language,
        "provider": provider,
        "model": model,
        "demo_mode": False,
    })


@app.post("/api/tts")
def tts():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    language = (data.get("language") or "en").strip()

    if not text:
        return jsonify({"error": "`text` is required."}), 400

    audio_bytes, engine, error = synthesize_speech(text, language)

    if not audio_bytes:
        return jsonify({"error": error or "TTS generation failed.", "fallback": "browser-speech-synthesis"}), 503

    return send_file(
        io.BytesIO(audio_bytes),
        mimetype="audio/mpeg",
        as_attachment=False,
        download_name="saki-speech.mp3",
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
