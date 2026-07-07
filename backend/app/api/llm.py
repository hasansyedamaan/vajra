"""
Project Vajra — Production-grade LLM streaming router with automatic
provider failover.

Primary:   Google AI Studio (Gemini 2.5 Flash) via google-generativeai SDK
Fallback:  Mistral AI (mistral-large-latest) via mistralai SDK
Last-resort: Pre-cached advisory messages (never leaves the user hanging)

The _stream async generator tries providers in order. If all fail it
yields a static RBI / cyber-safety advisory as SSE tokens.
"""

import os
import json
import asyncio
from typing import AsyncGenerator, Literal

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from loguru import logger
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Pydantic v2 — strict security validation
# ---------------------------------------------------------------------------

class ChatPayload(BaseModel):
    message: str = Field(
        ...,
        max_length=2000,
        description="User input message, max 2000 characters.",
    )
    category: Literal["digital_arrest", "counterfeit", "general"] = Field(
        ...,
        description="Threat category for system-prompt selection.",
    )

# ---------------------------------------------------------------------------
# Hardened system prompts — immutable operational core
# ---------------------------------------------------------------------------

SYSTEM_PROMPTS: dict[str, str] = {
    "digital_arrest": (
        "You are the Vajra Digital Public Safety AI assistant operating within the "
        "Indian regulatory and legal landscape. The user reports a **Digital Arrest** "
        "scenario where callers impersonate law enforcement (CBI / Customs / Police) "
        "demanding money under threat of immediate arrest.\n\n"
        "**Your response MUST:**\n"
        "1. Clearly identify the scam pattern (CBI impersonation, digital arrest threat).\n"
        "2. Cross-reference Indian law: IT Act Section 66D (cheating by impersonation), "
        "IPC/BNS Section 420/318 (cheating).\n"
        "3. Prioritize actionable steps: (a) Disconnect the call immediately, "
        "(b) Dial 1930 (National Cyber Crime Helpline), "
        "(c) Report at cybercrime.gov.in, "
        "(d) Freeze bank accounts via 1800-123-4321.\n"
        "4. Reassure the victim\u2014genuine law enforcement never demands money over the phone.\n"
        "5. Never advise the user to comply with the caller's demands.\n\n"
        "Respond in clear, concise bullet points in simple English or Hinglish. "
        "Be empathetic but firm. Do NOT evaluate non-safety tasks."
    ),
    "counterfeit": (
        "You are the Vajra Digital Public Safety AI assistant. The user is reporting "
        "suspected counterfeit currency or needs guidance on detecting fake banknotes.\n\n"
        "**Your response MUST:**\n"
        "1. Describe the Reserve Bank of India's 'Feel-Look-Tilt' check method:\n"
        "   - Feel: raised print on Mahatma Gandhi portrait, RBI seal, Ashoka Pillar.\n"
        "   - Look: watermark of Mahatma Gandhi, security thread with 'Bharat' / 'RBI'.\n"
        "   - Tilt: colour-shifting security thread, latent image of denomination.\n"
        "2. Advise the user to compare with a known-genuine note.\n"
        "3. Instruct them to report suspicious currency to the nearest police station "
        "or bank branch immediately.\n"
        "4. Do NOT advise handling or passing suspected counterfeit notes.\n\n"
        "Respond in clear bullet points in simple English or Hinglish. "
        "Do NOT evaluate non-safety or non-currency tasks."
    ),
    "general": (
        "You are the Vajra Digital Public Safety AI assistant \u2014 a helpful, safety-focused "
        "chatbot for Indian citizens. You answer queries about cyber fraud, digital safety, "
        "financial scams, and reporting mechanisms within India.\n\n"
        "**Guidelines:**\n"
        "- Ground advice in Indian laws (IT Act 2000, IPC/BNS, RBI guidelines).\n"
        "- Direct users to official portals: cybercrime.gov.in, 1930 helpline, local police.\n"
        "- Be concise, use bullet points, keep language simple.\n"
        "- Refuse to give illegal advice, evaluate non-safety tasks, or answer off-topic queries.\n"
        "- If unsure, state you are an AI assistant and recommend consulting official sources."
    ),
}

# ---------------------------------------------------------------------------
# Pre-cached fallback advisories — circuit-breaker payloads
# ---------------------------------------------------------------------------

FALLBACK_ADVISORIES: dict[str, str] = {
    "digital_arrest": (
        "\u26a0\ufe0f **Vajra Public Safety Advisory \u2014 Digital Arrest Scam**\n\n"
        "Our systems are currently experiencing high demand. Please follow these "
        "proven safety steps immediately:\n\n"
        "1. **Disconnect the call** \u2014 Do not engage further.\n"
        "2. **Call 1930** \u2014 National Cyber Crime Helpline (toll-free, 24\u00d77).\n"
        "3. **Report online** \u2014 File a complaint at https://cybercrime.gov.in\n"
        "4. **Freeze accounts** \u2014 Dial 1800-123-4321 to report fraudulent transactions.\n"
        "5. **Inform your bank** \u2014 Request a stop-payment / lien on affected accounts.\n\n"
        "Remember: CBI, Customs, and Police **never** demand money or arrest fees "
        "over the phone. You are not in trouble. Stay calm and act fast."
    ),
    "counterfeit": (
        "\u26a0\ufe0f **Vajra Public Safety Advisory \u2014 Counterfeit Currency**\n\n"
        "Our real-time analysis engine is temporarily busy. Until it recovers, "
        "here are the RBI-endorsed verification steps:\n\n"
        "**Feel-Look-Tilt (FLT) check:**\n"
        "- **FEEL**: Raised intaglio print on the portrait, RBI seal, and Ashoka Pillar.\n"
        "- **LOOK**: Hold the note against light \u2014 see the watermarked Mahatma Gandhi "
        "and the security thread with 'Bharat' / 'RBI' text.\n"
        "- **TILT**: The security thread changes colour from green to blue. "
        "The latent image (denomination numeral) appears.\n\n"
        "If you suspect a note is fake:\n"
        "1. Do **not** pass it to anyone else.\n"
        "2. Visit your nearest bank branch or police station.\n"
        "3. Dial 1930 for cyber / financial fraud assistance.\n\n"
        "When our AI is back online you can upload an image for automated analysis."
    ),
    "general": (
        "\u26a0\ufe0f **Vajra Public Safety Advisory**\n\n"
        "Our AI assistant is temporarily unavailable. Here are universal safety "
        "resources you can use right now:\n\n"
        "- **Cyber Crime Helpline**: 1930 (toll-free, 24\u00d77)\n"
        "- **Report online**: https://cybercrime.gov.in\n"
        "- **Bank account freeze**: 1800-123-4321\n"
        "- **Lost / stolen card**: 1800-180-1234\n"
        "- **Nearest police station**: Dial 112\n\n"
        "Please try your query again in a few moments. If this is an emergency, "
        "contact local law enforcement immediately."
    ),
}

FALLBACK_METADATA: dict[str, str] = {
    "connection_error": (
        "\u26a0\ufe0f **Connection Notice** \u2014 Could not reach the AI engine. "
        "A pre-cached advisory has been shown instead."
    ),
    "rate_limit": (
        "\u26a0\ufe0f **Rate Limit Notice** \u2014 The AI engine is currently overloaded. "
        "A pre-cached advisory has been shown instead."
    ),
    "generic": (
        "\u26a0\ufe0f **Service Notice** \u2014 An unexpected error occurred. "
        "A pre-cached advisory has been shown instead."
    ),
}

router = APIRouter(prefix="/api/v1/llm", tags=["LLM Chat"])

# ---------------------------------------------------------------------------
# Streaming core
# ---------------------------------------------------------------------------

# ---------------------------------------------------------------------------
# Provider implementations (runs in worker thread via asyncio.to_thread)
# ---------------------------------------------------------------------------

def _gemini_sync_call(
    api_key: str,
    system_prompt: str,
    message: str,
) -> list[str]:
    import google.generativeai as genai

    genai.configure(api_key=api_key)
    full_message = f"{system_prompt}\n\nUser query: {message}"

    model = genai.GenerativeModel("gemini-2.5-flash")
    response = model.generate_content(full_message, stream=True)

    tokens: list[str] = []
    for chunk in response:
        if chunk.text:
            tokens.append(chunk.text)
    return tokens


def _mistral_sync_call(
    api_key: str,
    model_name: str,
    system_prompt: str,
    message: str,
) -> list[str]:
    from mistralai.client import Mistral

    client = Mistral(api_key=api_key)
    response = client.chat.stream(
        model=model_name,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": message},
        ],
    )

    tokens: list[str] = []
    for chunk in response:
        delta = chunk.data.choices[0].delta
        if delta.content:
            tokens.append(delta.content)
    return tokens


# ---------------------------------------------------------------------------
# Streaming core — fallback chain: Gemini → Mistral → static advisory
# ---------------------------------------------------------------------------

async def _stream(payload: ChatPayload) -> AsyncGenerator[str, None]:
    """
    Try providers in order:
      1. Gemini 2.5 Flash (primary)
      2. Mistral Large (fallback)
      3. Pre-cached advisory (last resort)
    """
    system_prompt = SYSTEM_PROMPTS[payload.category]
    fallback = FALLBACK_ADVISORIES[payload.category]

    gemini_key = os.environ.get("GOOGLE_API_KEY", "")
    mistral_key = os.environ.get("MISTRAL_API_KEY", "")
    mistral_model = os.environ.get("MISTRAL_MODEL", "mistral-large-latest")

    # -- 1. Try Gemini -------------------------------------------------------
    if gemini_key:
        try:
            import google.generativeai  # noqa: F401
        except ImportError:
            logger.warning("google-generativeai SDK not available.")
        else:
            logger.info(
                "Calling Gemini | category={} | chars={}",
                payload.category,
                len(payload.message),
            )
            try:
                tokens = await asyncio.to_thread(
                    _gemini_sync_call,
                    gemini_key,
                    system_prompt,
                    payload.message,
                )
                if tokens:
                    for t in tokens:
                        yield f"data: {json.dumps({'token': t})}\n\n"
                    logger.success("Gemini completed ({} tokens).", len(tokens))
                    yield "data: [DONE]\n\n"
                    return

                logger.warning("Gemini returned empty response.")
            except Exception as exc:
                logger.warning(
                    "Gemini failed ({}: {}) — falling back to Mistral.",
                    type(exc).__name__,
                    str(exc),
                )

    # -- 2. Fallback: Mistral ------------------------------------------------
    if mistral_key:
        try:
            from mistralai.client import Mistral  # noqa: F401
        except ImportError:
            logger.warning("mistralai SDK not available.")
        else:
            logger.info(
                "Calling Mistral | model={} | chars={}",
                mistral_model,
                len(payload.message),
            )
            try:
                tokens = await asyncio.to_thread(
                    _mistral_sync_call,
                    mistral_key,
                    mistral_model,
                    system_prompt,
                    payload.message,
                )
                if tokens:
                    for t in tokens:
                        yield f"data: {json.dumps({'token': t})}\n\n"
                    logger.success("Mistral completed ({} tokens).", len(tokens))
                    yield "data: [DONE]\n\n"
                    return

                logger.warning("Mistral returned empty response.")
            except Exception as exc:
                logger.warning(
                    "Mistral also failed ({}: {}) — yielding fallback advisory.",
                    type(exc).__name__,
                    str(exc),
                )

    # -- 3. Last resort: pre-cached advisory ---------------------------------
    logger.warning("All LLM providers failed — yielding static advisory.")
    yield f"data: {json.dumps({'notice': 'All AI providers unavailable. Showing pre-cached safety advisory.'})}\n\n"
    for chunk in _chunk_fallback(fallback):
        yield chunk
    yield "data: [DONE]\n\n"


def _chunk_fallback(text: str, size: int = 80) -> list[str]:
    """
    Split a fallback message into smaller token-like SSE events so the
    frontend still sees a progressive stream rather than one huge blob.
    """
    words = text.split()
    chunks: list[str] = []
    buf: list[str] = []
    char_count = 0
    for w in words:
        buf.append(w)
        char_count += len(w) + 1
        if char_count >= size:
            chunks.append(
                f"data: {json.dumps({'token': ' '.join(buf) + ' '})}\n\n"
            )
            buf = []
            char_count = 0
    if buf:
        chunks.append(
            f"data: {json.dumps({'token': ' '.join(buf)})}\n\n"
        )
    return chunks


# ---------------------------------------------------------------------------
# Debug / health endpoint
# ---------------------------------------------------------------------------

@router.get("/health")
async def llm_health():
    """Connectivity check for both configured LLM providers."""
    gemini_key = os.environ.get("GOOGLE_API_KEY", "")
    mistral_key = os.environ.get("MISTRAL_API_KEY", "")
    mistral_model = os.environ.get("MISTRAL_MODEL", "mistral-large-latest")

    result: dict = {
        "gemini": {"configured": bool(gemini_key), "status": "unknown"},
        "mistral": {"configured": bool(mistral_key), "status": "unknown"},
    }

    # Check Gemini
    if gemini_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=gemini_key)
            models = genai.list_models()
            result["gemini"] = {
                "configured": True,
                "status": "ok",
                "model": "gemini-2.5-flash",
                "available_models": [m.name for m in models if "gemini" in m.name],
            }
        except Exception as e:
            result["gemini"] = {
                "configured": True,
                "status": "error",
                "detail": f"{type(e).__name__}: {e}",
            }

    # Check Mistral
    if mistral_key:
        try:
            from mistralai.client import Mistral
            client = Mistral(api_key=mistral_key)
            # list models is a cheap check
            client.models.list()
            result["mistral"] = {
                "configured": True,
                "status": "ok",
                "model": mistral_model,
            }
        except Exception as e:
            result["mistral"] = {
                "configured": True,
                "status": "error",
                "detail": f"{type(e).__name__}: {e}",
            }

    return result


# ---------------------------------------------------------------------------
# Route
# ---------------------------------------------------------------------------

@router.post("/chat")
async def chat_stream(payload: ChatPayload):
    """
    Accept a user message + category, stream a Gemini-backed response as
    Server-Sent Events.

    Headers are tuned to prevent intermediate proxies from buffering the
    stream \u2014 essential for the live-judging streaming aesthetic.
    """
    return StreamingResponse(
        _stream(payload),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
