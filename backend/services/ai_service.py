"""
Thin wrapper around Google Gemini / OpenAI so the rest of the app doesn't
care which provider is configured. Auto-detects based on which API key is
present in the environment, defaulting to Gemini if both are set.
"""
import os


def get_active_provider():
    """Returns ('gemini'|'openai'|None, model_name, reason_if_none)."""
    forced = (os.environ.get("AI_PROVIDER") or "").strip().lower()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    openai_key = os.environ.get("OPENAI_API_KEY", "").strip()

    if forced == "gemini" and gemini_key:
        return "gemini", os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"), None
    if forced == "openai" and openai_key:
        return "openai", os.environ.get("OPENAI_MODEL", "gpt-4o-mini"), None

    if gemini_key:
        return "gemini", os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"), None
    if openai_key:
        return "openai", os.environ.get("OPENAI_MODEL", "gpt-4o-mini"), None

    return None, None, "No GEMINI_API_KEY or OPENAI_API_KEY found in environment."


def _history_to_gemini_contents(history, latest_message):
    from google.genai import types
    contents = []
    for turn in history or []:
        role = "user" if turn.get("role") == "user" else "model"
        text = turn.get("content") or turn.get("text") or ""
        if text:
            contents.append(types.Content(role=role, parts=[types.Part(text=text)]))
    contents.append(types.Content(role="user", parts=[types.Part(text=latest_message)]))
    return contents


def _history_to_openai_messages(history, latest_message, system_prompt):
    messages = [{"role": "system", "content": system_prompt}]
    for turn in history or []:
        role = "user" if turn.get("role") == "user" else "assistant"
        text = turn.get("content") or turn.get("text") or ""
        if text:
            messages.append({"role": role, "content": text})
    messages.append({"role": "user", "content": latest_message})
    return messages


def generate_reply(message: str, system_prompt: str, history: list):
    """Calls whichever provider is configured. Raises RuntimeError on
    misconfiguration/failure with a human-readable message — never fakes a
    response."""
    provider, model, reason = get_active_provider()
    if provider is None:
        raise RuntimeError(reason)

    if provider == "gemini":
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
        contents = _history_to_gemini_contents(history, message)
        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.6,
            ),
        )
        text = (response.text or "").strip()
        if not text:
            raise RuntimeError("Gemini returned an empty response.")
        return text, provider, model

    if provider == "openai":
        from openai import OpenAI

        client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
        messages = _history_to_openai_messages(history, message, system_prompt)
        completion = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=0.6,
        )
        text = (completion.choices[0].message.content or "").strip()
        if not text:
            raise RuntimeError("OpenAI returned an empty response.")
        return text, provider, model

    raise RuntimeError("Unsupported AI provider configuration.")


def ping_provider():
    """Cheap connectivity check used by /api/health. Returns
    (ok: bool, provider, model, detail)."""
    provider, model, reason = get_active_provider()
    if provider is None:
        return False, None, None, reason

    try:
        if provider == "gemini":
            from google import genai
            client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
            resp = client.models.generate_content(
                model=model,
                contents="ping",
            )
            ok = bool(resp and resp.text is not None)
            return ok, provider, model, None if ok else "Empty response from Gemini."
        else:
            from openai import OpenAI
            client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
            resp = client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": "ping"}],
                max_tokens=5,
            )
            ok = bool(resp.choices and resp.choices[0].message.content is not None)
            return ok, provider, model, None if ok else "Empty response from OpenAI."
    except Exception as exc:  # noqa: BLE001
        return False, provider, model, str(exc)
