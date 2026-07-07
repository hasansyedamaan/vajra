import os
import re
from typing import Dict, Any, List, Optional
from loguru import logger

MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "model.joblib")
KEYWORD_MAP_PATH = os.path.join(MODEL_DIR, "keyword_map.joblib")

_pipeline = None
_keyword_map = None

SCAM_TYPES_MAP = {
    "Digital Arrest Scam": ["arrest", "cbi", "police", "digital arrest", "warrant", "jail", "supreme court", "high court"],
    "CBI Impersonation": ["cbi", "investigation", "enforcement directorate", "ed officer", "case registered"],
    "Customs Seizure Fraud": ["customs", "parcel", "seized", "smuggling", "narcotics", "illegal courier"],
    "KYC Update Scam": ["kyc", "link expires", "update pan", "bank account frozen", "verify aadhaar"],
    "Loan Approval Fraud": ["loan approved", "processing fee", "sanction letter", "disbursement"],
    "Lottery Scam": ["congratulations", "won", "lottery", "prize", "lucky draw"],
    "Courier Seizure Scam": ["courier", "dhl", "fedex", "seized package", "customs clearance"],
    "Insurance Refund Scam": ["insurance", "refund", "settlement", "claim amount", "processing charges"],
    "Job Offer Fraud": ["job offer", "registration fee", "appointment letter", "joining bonus"],
    "Emergency Scam": ["accident", "hospital", "emergency", "need money", "relative"],
}


def load_model():
    global _pipeline, _keyword_map
    if _pipeline is not None:
        return True

    if not os.path.exists(MODEL_PATH):
        logger.warning("ML model not found at {}. Run train_model.py first.", MODEL_PATH)
        return False

    try:
        import joblib
        _pipeline = joblib.load(MODEL_PATH)
        _keyword_map = joblib.load(KEYWORD_MAP_PATH) if os.path.exists(KEYWORD_MAP_PATH) else {}
        logger.success("ML model loaded successfully")
        return True
    except Exception as e:
        logger.error(f"Failed to load ML model: {e}")
        return False


def detect_scam_type(text: str) -> str:
    text_lower = text.lower()
    scores = {}
    for stype, keywords in SCAM_TYPES_MAP.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[stype] = score
    if not scores:
        return "Digital Arrest Scam"
    return max(scores, key=scores.get)  # type: ignore


def extract_flagged_keywords(text: str) -> List[str]:
    text_lower = text.lower()
    flagged = []
    seen = set()
    for keywords in SCAM_TYPES_MAP.values():
        for kw in keywords:
            if kw not in seen and kw in text_lower:
                flagged.append(kw)
                seen.add(kw)
    return flagged


def predict(text: str) -> Dict[str, Any]:
    loaded = load_model()

    if not loaded or _pipeline is None:
        logger.info("ML model unavailable, using rule-based fallback")
        return _rule_based_fallback(text)

    try:
        proba = _pipeline.predict_proba([text])[0]
        scam_idx = list(_pipeline.classes_).index(1)
        confidence = float(proba[scam_idx]) * 100

        is_scam = confidence >= 50

        flagged_keywords = extract_flagged_keywords(text)
        scam_type = detect_scam_type(text) if is_scam else None

        summary_lines = []
        if is_scam:
            summary_lines.append(f"ML model detects high scam probability ({confidence:.1f}%).")
            if flagged_keywords:
                summary_lines.append(f"Flagged indicators: {', '.join(flagged_keywords[:5])}.")
            summary_lines.append("This message matches known scam patterns.")
        else:
            summary_lines.append(f"ML model indicates this message is legitimate ({100 - confidence:.1f}% confidence).")
            summary_lines.append("No significant scam patterns detected.")

        logger.info(f"ML prediction: is_scam={is_scam}, confidence={confidence:.1f}%")

        return {
            "is_scam": is_scam,
            "confidence_score": round(confidence, 1),
            "flagged_keywords": flagged_keywords,
            "scam_type": scam_type,
            "summary": " ".join(summary_lines),
        }

    except Exception as e:
        logger.warning(f"ML prediction failed: {e}. Falling back to rules.")
        return _rule_based_fallback(text)


def _rule_based_fallback(text: str) -> Dict[str, Any]:
    """
    Simple rule-based detection when the model isn't available.
    Uses keyword matching and heuristics.
    """
    text_lower = text.lower()

    scam_keywords = [
        "arrest", "cbi", "customs", "police", "warrant", "jail", "kyc",
        "lottery", "won", "prize", "urgent", "immediately", "confidential",
        "don't tell anyone", "do not tell", "processing fee", "seized",
        "parcel", "illegal", "money laundering", "aadhaar blocked",
        "bank account frozen", "otp", "click here", "verify now",
        "digital arrest", "supreme court", "enforcement directorate",
    ]
    legit_keywords = [
        "thank you", "payment successful", "credited", "statement",
        "reminder", "meeting", "appointment", "delivery", "confirmed",
        "booking", "recharge successful", "emi charged",
    ]

    scam_score = sum(2 for kw in scam_keywords if kw in text_lower)
    legit_score = sum(1 for kw in legit_keywords if kw in text_lower)

    urgency_indicators = ["immediately", "urgent", "as soon as possible", "right now", "within 2 hours"]
    urgency_score = sum(2 for kw in urgency_indicators if kw in text_lower)

    money_terms = ["rs ", "rupees", "pay", "transfer", "send", "amount"]
    money_score = sum(1 for kw in money_terms if kw in text_lower)

    total_scam_score = scam_score + urgency_score + money_score

    is_scam = total_scam_score > legit_score + 2
    confidence = min(95, max(55, total_scam_score * 8)) if is_scam else min(40, max(10, legit_score * 5))
    confidence = round(confidence, 1)

    flagged = extract_flagged_keywords(text)
    scam_type = detect_scam_type(text) if is_scam else None

    summary_parts = []
    if is_scam:
        summary_parts.append(f"Rule-based analysis: High scam probability ({confidence:.1f}%).")
        if flagged:
            summary_parts.append(f"Matches known patterns: {', '.join(flagged[:5])}.")
    else:
        summary_parts.append(f"This message appears legitimate ({100 - confidence:.1f}% confidence).")

    logger.info(f"Rule-based fallback: is_scam={is_scam}, confidence={confidence:.1f}%")

    return {
        "is_scam": is_scam,
        "confidence_score": confidence,
        "flagged_keywords": flagged,
        "scam_type": scam_type,
        "summary": " ".join(summary_parts),
    }
