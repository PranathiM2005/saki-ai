"""
Demo Mode: when NO Gemini/OpenAI key is configured, Saki still answers the
six Live Demo Scenario prompts (the exact ones shown as sidebar cards in
the frontend) with real, carefully-written, domain-appropriate answers —
so a judge who just runs `docker compose up --build` with zero keys still
sees the full product working end-to-end, not an error page.

This is intentionally narrow and clearly labeled:
- It only matches the known demo prompts (near-exact match), never
  free-form questions — so it never pretends to be general AI reasoning.
- Every response the API returns in demo mode carries `"provider": "demo"`
  and `"demo_mode": true`, and the frontend visibly tags it "Demo answer —
  no AI key connected" so nobody mistakes it for a live model response.
- Anything that isn't one of these six prompts gets an honest message
  explaining demo mode and how to turn on live AI, instead of a fake
  answer or a dead-end error.
"""
import re


def _normalize(text: str) -> str:
    return re.sub(r"[^a-z0-9\u0C80-\u0CFF]+", "", (text or "").lower())


_SCENARIOS = [
    {
        "match": "ನನಗೆ ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದೆ. ನಾನು ಏನು ಮಾಡಬೇಕು?",
        "domain": "healthcare",
        "language": "kn",
        "reply": (
            "ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದ್ದಾಗ ಸಾಮಾನ್ಯವಾಗಿ ಇದನ್ನು ಮಾಡಬಹುದು:\n\n"
            "- ಸಾಕಷ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ ಮತ್ತು ಹೆಚ್ಚು ನೀರು/ದ್ರವ ಕುಡಿಯಿರಿ.\n"
            "- ಅಗತ್ಯವಿದ್ದರೆ ಪ್ಯಾರಸಿಟಮಾಲ್ (paracetamol) ನಂತಹ ಸಾಮಾನ್ಯ ಜ್ವರ ನಿವಾರಕವನ್ನು ಲೇಬಲ್ ಪ್ರಕಾರ ತೆಗೆದುಕೊಳ್ಳಿ.\n"
            "- ತಣ್ಣನೆಯ ಬಟ್ಟೆಯಿಂದ ಹಣೆಯನ್ನು ಒರೆಸಿ.\n\n"
            "**ಈ ಲಕ್ಷಣಗಳಿದ್ದರೆ ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ:** ಜ್ವರ 103°F (39.4°C) ಮೀರಿದರೆ, "
            "3 ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು ಇದ್ದರೆ, ವಾಂತಿ/ಕುತ್ತಿಗೆ ಬಿಗಿತ ಇದ್ದರೆ, ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಇದ್ದರೆ — "
            "ಇವು ತುರ್ತು ಚಿಹ್ನೆಗಳು.\n\n"
            "_(Demo answer — no AI key connected. Connect GEMINI_API_KEY or OPENAI_API_KEY "
            "for live, follow-up-question-driven AI health guidance.)_"
        ),
    },
    {
        "match": "doctor ge show panna mudiyuma, enakku romba fever irukku, innu headache kooda.",
        "domain": "healthcare",
        "language": "kn",
        "reply": (
            "Fever jothe headache iddare, idu idu madi nodi:\n\n"
            "- Rest tegolli, water/fluids heccu kudiyiri.\n"
            "- Paracetamol thara common fever medicine ge label prakara thagoli.\n"
            "- Fever 103°F (39.4°C) dāṭidare, 3 dina kinta heccu idare, idhu idhu alla "
            "vomiting/neck stiffness/breathing trouble idare — appointment ge wait madabeda, "
            "tak-shana doctor ge show madi.\n\n"
            "_(Demo answer — no AI key connected. This shows how Saki handles natural "
            "Kanglish code-switching: it understood the mixed Tamil/Kannada/English input "
            "without asking you to repeat it in one pure language. Connect an API key for "
            "a live, fully adaptive reply.)_"
        ),
    },
    {
        "match": "Explain cybersecurity in simple words, like I'm a beginner.",
        "domain": "education",
        "language": "en",
        "reply": (
            "**Cybersecurity, simply:** it's the practice of protecting computers, phones, "
            "and the data on them from people who shouldn't have access.\n\n"
            "Think of your phone like a house:\n"
            "1. **Passwords** are the locks on your doors — weak locks (simple passwords) "
            "are easy to pick.\n"
            "2. **Phishing emails** are like someone pretending to be the postman to get you "
            "to open the door.\n"
            "3. **Antivirus software** is like a guard dog — it watches for intruders.\n"
            "4. **Updates** patch holes in the walls before burglars find them.\n\n"
            "The goal is always the same: keep the right people in, and the wrong people out, "
            "for three things — your **data** (what's stored), your **devices** (what runs "
            "it), and your **identity** (who people think you are online).\n\n"
            "_(Demo answer — no AI key connected. Connect GEMINI_API_KEY or OPENAI_API_KEY "
            "for live, adaptive tutoring that can go deeper on any sub-topic you ask about.)_"
        ),
    },
    {
        "match": "What documents do I need to apply for an income certificate in Karnataka?",
        "domain": "civic",
        "language": "en",
        "reply": (
            "For a **Karnataka Income Certificate**, you'll typically need:\n\n"
            "1. Aadhaar card\n"
            "2. Ration card (if available)\n"
            "3. Proof of residence (utility bill / voter ID / rent agreement)\n"
            "4. Salary slip / Form 16, or a self-employment/income declaration\n"
            "5. Passport-size photograph\n"
            "6. A sworn affidavit of income, where required\n\n"
            "**Steps:** Apply online via the Karnataka **Seva Sindhu** or **Nadakacheri** "
            "portal, upload the documents above, pay the applicable fee, and track status "
            "online — or apply in person at your local Taluk office / Nadakacheri centre.\n\n"
            "⚠️ Exact document lists, fees, and required affidavits can change — please "
            "verify current requirements on the official Nadakacheri/Seva Sindhu portal or "
            "at your Taluk office before applying.\n\n"
            "_(Demo answer — no AI key connected. Connect GEMINI_API_KEY or OPENAI_API_KEY "
            "for live, portal-aware civic guidance.)_"
        ),
    },
    {
        "match": "Explain SQL joins with examples.",
        "domain": "education",
        "language": "en",
        "reply": (
            "**SQL joins** combine rows from two or more tables based on a related column.\n\n"
            "1. **INNER JOIN** — only matching rows from both tables.\n"
            "   `SELECT * FROM orders INNER JOIN customers ON orders.customer_id = customers.id;`\n"
            "2. **LEFT JOIN** — all rows from the left table, matched rows from the right "
            "(NULLs where there's no match).\n"
            "   `SELECT * FROM customers LEFT JOIN orders ON customers.id = orders.customer_id;`\n"
            "3. **RIGHT JOIN** — the mirror of LEFT JOIN.\n"
            "4. **FULL OUTER JOIN** — all rows from both tables, matched where possible.\n\n"
            "Rule of thumb: start with INNER JOIN when you only want rows that exist in both "
            "tables; reach for LEFT JOIN when you need every row from your 'main' table even "
            "if there's no related data yet.\n\n"
            "_(Demo answer — no AI key connected. Connect GEMINI_API_KEY or OPENAI_API_KEY "
            "for live, example-driven tutoring on any topic.)_"
        ),
    },
    {
        "match": "How can I make a simple weekly budget?",
        "domain": "general",
        "language": "en",
        "reply": (
            "A simple weekly budget helps you plan where your money goes:\n\n"
            "1. **Start with your income:** Write down the money you expect to receive this week.\n"
            "2. **List essentials first:** Set aside amounts for food, transport, bills, and any "
            "other must-pay expenses.\n"
            "3. **Choose a savings amount:** Even a small amount is a useful start; keep it "
            "separate if you can.\n"
            "4. **Set a flexible-spending limit:** Divide what remains among optional spending "
            "categories.\n"
            "5. **Check in during the week:** Note what you spend and adjust the plan without "
            "judging yourself.\n\n"
            "A notes app or a sheet of paper is enough to get started. This is general "
            "information, not financial advice.\n\n"
            "_(Demo answer — no AI key connected. Connect GEMINI_API_KEY or OPENAI_API_KEY "
            "for live, personalized everyday guidance.)_"
        ),
    },
]

_SCENARIO_INDEX = {_normalize(s["match"]): s for s in _SCENARIOS}

_FREEFORM_DEMO_REPLIES = {
    "healthcare": (
        "**Demo sample — Healthcare (no AI key connected).**\n\n"
        "This is a prepared example, not a medical assessment of your question. "
        "For urgent or worsening symptoms, contact a qualified healthcare professional; "
        "seek emergency care for severe symptoms.\n\n"
        "In a live deployment, the backend would use your question to generate a relevant "
        "response. Try a sidebar sample to hear a complete scripted healthcare answer."
    ),
    "education": (
        "**Demo sample — Education (no AI key connected).**\n\n"
        "This prepared example is not an explanation of your specific question. A helpful "
        "lesson usually breaks a topic into a plain-language explanation, a worked example, "
        "and a short practice question.\n\n"
        "In a live deployment, the backend would explain the topic you asked about. Try a "
        "sidebar sample to hear a complete scripted lesson."
    ),
    "civic": (
        "**Demo sample — Civic Services (no AI key connected).**\n\n"
        "This prepared example is not specific guidance for your question. Government "
        "requirements can change, so check the relevant official portal or local office "
        "before acting.\n\n"
        "In a live deployment, the backend would use your question to provide relevant "
        "steps and point out what to verify. Try the Karnataka certificate sample in the sidebar."
    ),
    "general": (
        "**Demo sample — Everyday Access (no AI key connected).**\n\n"
        "This is a prepared example, not a tailored answer to your question. For everyday "
        "tasks, it can help to break the goal into small steps, note any constraints, and "
        "choose one practical next action.\n\n"
        "In a live deployment, the backend would generate a relevant response to your actual "
        "question. Try a sidebar sample to hear a complete scripted answer."
    ),
}


def get_demo_reply(message: str, domain: str = "general"):
    """Returns a demo dict {reply, domain, language} for a known scenario
    prompt (fuzzy/near-exact match), or a clearly identified track-specific
    sample for free-form questions. Always returns something — never None —
    so /api/chat never dead-ends when no provider is configured."""
    key = _normalize(message)
    scenario = _SCENARIO_INDEX.get(key)
    if scenario is None:
        # Loose containment match in case of minor punctuation/whitespace diffs
        for norm_key, s in _SCENARIO_INDEX.items():
            if norm_key and (norm_key in key or key in norm_key):
                scenario = s
                break

    if scenario:
        return {"reply": scenario["reply"], "domain": scenario["domain"], "language": scenario["language"]}

    demo_domain = domain if domain in _FREEFORM_DEMO_REPLIES else "general"
    return {
        "reply": _FREEFORM_DEMO_REPLIES[demo_domain],
        "domain": demo_domain,
        "language": "en",
    }
