# Saki AI — India Runs on Voice
### Scaler × Wispr Flow Hackathon — Round 2 submission

**Theme:** Everyday access for all (spanning into Healthcare access, Inclusive education, and
Public infrastructure & civic services — Saki is one voice-first assistant across all four).

**Problem:** Millions of Indians hit a wall the moment a task needs typing, tapping, or filling a
form in a language or script they're not comfortable reading/writing — a student stuck on a
concept, a patient unsure if a symptom is serious, a citizen lost in a government form. Saki lets
them just **speak**, in whatever language (or mix of languages) comes naturally, and get a real
answer back — spoken aloud.

This repo is a complete, working prototype: Python/Flask backend + React/Vite/Tailwind frontend.
**It starts with zero secret keys** — clone it, run it, and the UI loads and tells you honestly
that the AI isn't connected yet, rather than crashing or faking a green status. You only add a key
when you want live AI answers.

---

## Architecture

```
 +------------+       speech / text       +-----------------------+
 |   User     | ------------------------->|  React Frontend        |
 | (mic / kb) |<------------------------- |  Vite . Tailwind        |
 +------------+      spoken / text reply  |  :5173                  |
                                           |  - SpeechRecognition    |
                                           |  - AnalyserNode UI      |
                                           |  - Hands-Free loop      |
                                           +------------+------------+
                                                        | REST (JSON)
                                                        v
                                           +-------------------------+
                                           |   Flask Backend          |
                                           |   :5000                  |
                                           |   /api/health             |
                                           |   /api/chat                |
                                           |   /api/tts                   |
                                           +------------+--------------+
                                  +---------------------+--------------------+
                                  v                      v                     v
                       +-------------------+  +-------------------+  +-------------------+
                       | Gemini 2.5 Flash   |  | OpenAI gpt-4o-mini |  | edge-tts / gTTS    |
                       | (google-genai SDK) |  | (auto-detected)    |  | -> MP3 bytes        |
                       +-------------------+  +-------------------+  +-------------------+
```

Track routing (Education / Healthcare / Civic Services / Everyday Access) and the 20-language +
code-switching instructions all live in `backend/services/domain_prompts.py`, which builds the
system prompt sent to whichever provider is configured.

---

## 3-Minute Setup

### Option A — Docker Compose, ONE port (recommended: zero setup, works for judges instantly)
```bash
docker compose up --build
```
Then open **http://localhost:5000** — that's it, one URL, one port. The root `Dockerfile` builds
the React frontend and bakes the static build into the Flask backend, which serves the UI and the
`/api/*` routes together on the same port (see `backend/app.py`'s `serve_app`) — no separate
frontend process, no CORS to think about, no second tab to open.

No `.env` file, no API key, nothing else to configure.

**With no key set, the app still works — it runs in Demo Mode.** `/api/health` honestly
reports `ai_connected: false` (never a fake green status), and `/api/chat` answers the 6 **Live
Demo Scenario** prompts in the sidebar with pre-written, clearly-labeled answers ("Demo
answer · no AI key" badge on the message) instead of erroring out. Everything else — the voice
loop, waveform visualizer, language selector, hands-free mode, TTS playback — runs exactly as it
would with a live key. This is specifically so a judge can clone the repo and see the whole product
working end-to-end in one command, before ever touching an API key.

To see **live AI** answers to arbitrary questions instead of the 6 scripted demos:
```bash
cp .env.example .env        # then paste in GEMINI_API_KEY or OPENAI_API_KEY
docker compose up --build
```
Stop everything with `docker compose down`.

**Actively developing the frontend?** Use the two-container dev setup instead, which gives you
Vite hot-reload on code changes (still just one browser URL — :5173 proxies `/api/*` to the
backend for you):
```bash
docker compose -f docker-compose.dev.yml up --build
```

### Option B — Run locally without Docker

#### 1. Backend
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```
Runs at `http://127.0.0.1:5000`. No `.env` file or API key is needed for Demo Mode. With no key
set, `GET /api/health` honestly reports `"ai_connected": false` — that's expected, not a bug.

To enable live AI answers (optional), copy `backend/.env.example` to `backend/.env` and set **one**
of:
```
GEMINI_API_KEY=your_key_here      # https://aistudio.google.com/apikey
OPENAI_API_KEY=your_key_here      # https://platform.openai.com/api-keys
```
Restart with `.\.venv\Scripts\python.exe app.py`. `/api/health` should now show
`"ai_connected": true`.

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` — you still only need this **one** URL even though the backend is
running separately on :5000; `vite.config.js` proxies every `/api/*` call to it automatically.

---

## Demo questions and answers (no API key required)

Select any **Live Demo Scenario** card in the sidebar. It selects the track and language, sends the
question, shows the pre-written answer with a **Demo answer · no AI key** badge, and plays the
answer aloud automatically:

| Track | Sample question | Demo answer |
|---|---|---|
| Healthcare (Kannada) | `ನನಗೆ ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದೆ. ನಾನು ಏನು ಮಾಡಬೇಕು?` | Kannada self-care guidance and clear warning signs for seeking urgent medical care. |
| Healthcare (Kanglish) | `Doctor ge show panna mudiyuma, enakku romba fever irukku, innu headache kooda.` | Mixed-language response with basic care and warning signs. |
| Education | `Explain cybersecurity in simple words, like I'm a beginner.` | Beginner-friendly explanation using passwords, phishing, antivirus, and updates. |
| Civic Services | `What documents do I need to apply for an income certificate in Karnataka?` | Document checklist and application steps, with a reminder to verify current official requirements. |
| Education | `Explain SQL joins with examples.` | Short explanation and SQL examples for INNER, LEFT, RIGHT, and FULL OUTER joins. |
| Everyday Access | `How can I make a simple weekly budget?` | Practical steps to plan weekly income, essentials, savings, and flexible spending. |

These are fixed demo examples, not live model answers. You can also type a free-form question or
tap the microphone and ask it aloud. In no-key mode, Saki displays and speaks a clearly labeled,
track-specific **demo sample**; it does not pretend that the sample answers your specific question.
With a live AI provider configured, the backend handles free-form questions and generates a
relevant answer instead. Browser speech recognition requires a supported browser and microphone
permission; spoken output uses server TTS when available and falls back to browser speech.

## Round 2 Demo Walkthrough (Section 15 scenarios)

Use the sidebar cards to demonstrate the Kannada health response, Kanglish code-switching,
cybersecurity explainer, and Karnataka income-certificate checklist. Finish with SQL joins or the
weekly-budget example to show education and everyday-access use cases.

For the live/voice version of the demo: toggle **Hands-Free Mode**, tap the mic once, and speak —
Saki auto-sends after ~1.5s of silence, thinks, speaks the answer out loud, then automatically
starts listening again for the next turn. The state pill (`Ready` -> `Listening...` -> `Thinking...`
-> `Speaking...`) makes the loop visible for judges.

The text input also auto-focuses and supports plain `Enter`-to-send, so a presenter dictating
through the **Wispr Flow desktop app** (or any OS-level dictation) can speak straight into the box
as an alternative path to the in-app mic.

---

## Submission checklist (this repo's part of it)

- [x] **Code on GitHub, public, starts without secret keys** — `.env` is git-ignored,
      `.env.example` ships with blank key fields, and the app doesn't just avoid crashing with no
      key — it runs a real, clearly-labeled **Demo Mode** (see below) so there's something genuine
      to see immediately.
- [x] **One-command build & run, one port** — `docker compose up --build` → one URL,
      `http://localhost:5000`. No `.env`, no local Python/Node install, no second tab for the
      frontend.
- [ ] **YouTube demo (<=3 min, public/unlisted)** — record the walkthrough above.
- [ ] **Pitch deck PDF** (problem, users, dependencies, launch plan) — not included in this repo;
      ask if you'd like a first draft generated.
- [ ] **Live link (optional bonus)** — deploy `backend/` (e.g. Render/Railway) and `frontend/`
      (e.g. Vercel/Netlify) separately; set `VITE_API_BASE` to the deployed backend URL and update
      the Flask CORS origin list in `backend/app.py` to match your deployed frontend domain.

## Known, honestly-stated limitations

- **Demo Mode is intentionally narrow.** With no API key configured, `/api/chat` only recognizes
  the 6 exact Live Demo Scenario prompts (see `backend/services/demo_fallback.py`) for complete
  prepared answers. Other free-form questions receive a clearly labeled track-specific sample,
  not a tailored answer; a configured live AI provider handles arbitrary questions.
- Browser `SpeechRecognition` (voice input) only ships in Chromium-based browsers and only
  reliably covers a subset of the 20 languages; unsupported ones fall back to `en-IN` recognition
  with a visible warning banner. Text input always works as a fallback.
- Server TTS (edge-tts/gTTS) doesn't have native neural voices for every one of the 20 languages
  (e.g. Sanskrit, Manipuri, Kashmiri, Sindhi, Bodo have partial/no coverage) — the frontend falls
  back to the browser's built-in `speechSynthesis` automatically when that happens.
- Civic/health answers are instructed to flag when official rules/fees/deadlines may have changed
  and to recommend verifying with the source — there's no live government API integration.

## Tech stack
React 18 . Vite 5 . Tailwind CSS 3 . lucide-react . Flask 3 . flask-cors . google-genai / openai .
edge-tts . gTTS
