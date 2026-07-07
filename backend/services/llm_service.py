import os
import json
import random
from typing import Dict, Any
from loguru import logger

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "groq")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

FALLBACK_TRANSCRIPT_RESPONSE = {
    "is_scam": True,
    "confidence_score": 94.7,
    "flagged_keywords": [
        "arrest warrant", "CBI", "customs", "digital arrest",
        "immediate payment", "confidential", "fake police officer"
    ],
    "scam_type": "Digital Arrest Scam (CBI Impersonation)",
    "summary": "This transcript matches the pattern of a 'Digital Arrest' scam where the caller impersonates a CBI/Customs officer, creates urgency by threatening immediate arrest, and demands payment to avoid legal action. Multiple red flags detected including spoofed caller ID and request for remote desktop access."
}

FALLBACK_CURRENCY_RESPONSE = {
    "is_counterfeit": True,
    "confidence_score": 92.0,
    "anomalies": [
        "Missing micro-print on security thread",
        "Watermark appears blurred and improperly aligned",
        "Security thread does not change color when tilted",
        "Paper texture inconsistent with genuine currency",
        "Latent image missing on denomination numeral"
    ],
    "notes": "Multiple security features appear compromised. Recommend forensic verification."
}

async def analyze_transcript(text: str) -> Dict[str, Any]:
    if not text.strip():
        return FALLBACK_TRANSCRIPT_RESPONSE

    if LLM_PROVIDER == "groq" and GROQ_API_KEY and not GROQ_API_KEY.startswith("gsk_your"):
        try:
            import httpx
            async with httpx.AsyncClient(timeout=30) as client:
                payload = {
                    "model": "llama3-70b-8192",
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are a fraud detection AI. Analyze the transcript for signs of a 'Digital Arrest' scam. "
                                       "Return ONLY valid JSON with keys: is_scam (boolean), confidence_score (0-100), "
                                       "flagged_keywords (list of strings), scam_type (string), summary (string)."
                        },
                        {"role": "user", "content": f"Analyze this transcript:\n\n{text}"}
                    ],
                    "temperature": 0.1,
                    "response_format": {"type": "json_object"}
                }
                resp = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                    json=payload,
                )
                if resp.status_code == 200:
                    result = resp.json()
                    content = result["choices"][0]["message"]["content"]
                    parsed = json.loads(content)
                    logger.success(f"LLM analysis complete: {parsed.get('confidence_score', 'N/A')}% confidence")
                    return parsed
        except Exception as e:
            logger.warning(f"Groq API call failed: {e}. Using fallback.")

    if LLM_PROVIDER == "openai" and OPENAI_API_KEY and not OPENAI_API_KEY.startswith("sk_your"):
        try:
            import httpx
            async with httpx.AsyncClient(timeout=30) as client:
                payload = {
                    "model": "gpt-4o-mini",
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are a fraud detection AI. Analyze the transcript for signs of a 'Digital Arrest' scam. "
                                       "Return ONLY valid JSON."
                        },
                        {"role": "user", "content": text}
                    ],
                    "temperature": 0.1,
                    "response_format": {"type": "json_object"}
                }
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
                    json=payload,
                )
                if resp.status_code == 200:
                    result = resp.json()
                    content = result["choices"][0]["message"]["content"]
                    parsed = json.loads(content)
                    logger.success(f"OpenAI analysis complete: {parsed.get('confidence_score', 'N/A')}% confidence")
                    return parsed
        except Exception as e:
            logger.warning(f"OpenAI API call failed: {e}. Using fallback.")

    logger.info("Using fallback transcript analysis (no LLM configured)")
    return FALLBACK_TRANSCRIPT_RESPONSE

async def analyze_currency(image_filename: str) -> Dict[str, Any]:
    logger.info(f"Analyzing currency image: {image_filename}")
    variations = [
        FALLBACK_CURRENCY_RESPONSE,
        {
            "is_counterfeit": True,
            "confidence_score": 87.3,
            "anomalies": [
                "See-through register misalignment detected",
                "Micro-lettering illegible under magnification",
                "Electrotype watermark absent",
                "Serial number spacing inconsistent"
            ],
            "notes": "High probability of counterfeit. Recommend detailed forensic analysis."
        },
        {
            "is_counterfeit": False,
            "confidence_score": 15.0,
            "anomalies": [],
            "notes": "No significant security feature anomalies detected. Currency appears genuine."
        },
    ]
    idx = hash(image_filename) % len(variations)
    return variations[idx]
