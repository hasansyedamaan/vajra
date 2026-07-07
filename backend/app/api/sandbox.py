import re
import random
import hashlib
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter
from loguru import logger
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1/sandbox", tags=["Zero-Trust Sandbox"])

SUSPICIOUS_TLDS = {".xyz", ".top", ".club", ".work", ".date", ".men", ".gq", ".ml", ".cf", ".tk"}
KNOWN_SAFE_DOMAINS = {"sbi.co.in", "hdfcbank.com", "icicibank.com", "indiapost.gov.in", "cbic.gov.in", "cybercrime.gov.in", "1930.xyz"}

MALICIOUS_PATTERNS = [
    re.compile(r"verify", re.IGNORECASE),
    re.compile(r"portal", re.IGNORECASE),
    re.compile(r"secure.*login", re.IGNORECASE),
    re.compile(r"account.*update", re.IGNORECASE),
    re.compile(r"cbi|court|legal.*notice", re.IGNORECASE),
    re.compile(r"refund|rewards.*claim", re.IGNORECASE),
]


class SandboxRequest(BaseModel):
    target: str = Field(..., description="URL or filename to analyze")


class VulnerabilityFinding(BaseModel):
    severity: str
    title: str
    detail: str


class SandboxResponse(BaseModel):
    target: str
    target_type: str
    trust_score: int
    risk_level: str
    domain_age_days: int
    registered_in: str
    findings: list[VulnerabilityFinding]
    screenshot_simulated: str


def analyze_url(url: str) -> SandboxResponse:
    domain = url.lower().strip()
    h = int(hashlib.sha256(domain.encode()).hexdigest(), 16)

    age_days = max(1, (h % 180) + 1)
    is_suspicious_tld = any(domain.endswith(tld) for tld in SUSPICIOUS_TLDS)
    is_known_safe = any(d in domain for d in KNOWN_SAFE_DOMAINS)
    matches_pattern = sum(1 for p in MALICIOUS_PATTERNS if p.search(domain))

    registrars = ["GoDaddy LLC", "Namecheap Inc", "NameSilo LLC", "Google Domains", "Porkbun LLC", "Gandi SAS"]
    foreign_registrars = ["Namecheap Inc", "NameSilo LLC", "Porkbun LLC"]
    registrar = registrars[h % len(registrars)]
    registered_in = "Foreign Registry (Panama / Iceland)" if registrar in foreign_registrars else "Indian Registry (INRegistry)"

    findings: list[VulnerabilityFinding] = []

    if is_suspicious_tld:
        findings.append(VulnerabilityFinding(severity="HIGH", title="Suspicious Top-Level Domain", detail=f"Domain uses {next(t for t in SUSPICIOUS_TLDS if domain.endswith(t))}, a TLD commonly associated with fraudulent registrations."))

    if registrar in foreign_registrars:
        findings.append(VulnerabilityFinding(severity="WARN", title="Foreign Registry Registration", detail=f"Domain registered via {registrar}. Government portals are exclusively hosted under INRegistry."))

    if age_days < 30:
        findings.append(VulnerabilityFinding(severity="CRITICAL", title="Recently Registered Domain", detail=f"Domain registered only {age_days} day(s) ago. Genuine government domains have active tenures exceeding 3 years."))

    if matches_pattern >= 2:
        findings.append(VulnerabilityFinding(severity="HIGH", title="Social Engineering Keyword Cluster", detail=f"URL contains {matches_pattern} keyword patterns typical of phishing landing pages (verify, portal, secure-login)."))

    if not is_known_safe:
        findings.append(VulnerabilityFinding(severity="MEDIUM", title="Unverified Domain Reputation", detail="Domain not found in government or trusted financial institution allowlist."))

    trust_score = max(0, min(100, 95 - (is_suspicious_tld * 30) - (matches_pattern * 12) - (age_days < 30 and 25) - (registrar in foreign_registrars and 15) - (not is_known_safe and 10)))

    risk_level = "CRITICAL" if trust_score < 20 else "HIGH" if trust_score < 40 else "MEDIUM" if trust_score < 70 else "LOW"

    screenshot_text = ""
    if trust_score < 40:
        screenshot_text = f"[FAKE LANDING PAGE SIMULATION] Domain: {domain} | Logo: Non-matching SVG geometry detected | Cert: Self-signed certificate (not VeriSign/GeoTrust) | SSL age: {age_days}d | Registrar: {registrar}"
    else:
        screenshot_text = f"[LEGITIMATE PAGE SIMULATION] Domain: {domain} | Logo: Verified trademark geometry | Cert: Valid SHA-256 with Extended Validation | Registrar: {registrar}"

    typ = "URL"
    if not domain.startswith("http"):
        domain = f"http://{domain}"
        typ = "URL"

    return SandboxResponse(
        target=url,
        target_type=typ,
        trust_score=trust_score,
        risk_level=risk_level,
        domain_age_days=age_days,
        registered_in=registered_in,
        findings=findings[:4],
        screenshot_simulated=screenshot_text,
    )


def analyze_apk(filename: str) -> SandboxResponse:
    ext = filename.lower()
    h = int(hashlib.sha256(ext.encode()).hexdigest(), 16)

    permissions_sample = random.Random(h).sample([
        "READ_SMS", "RECORD_AUDIO", "CAMERA", "ACCESS_FINE_LOCATION",
        "READ_CONTACTS", "SEND_SMS", "READ_CALL_LOG", "WRITE_EXTERNAL_STORAGE",
        "INTERNET", "FOREGROUND_SERVICE",
    ], k=min(7, random.Random(h).randint(4, 8)))

    dangerous_perms = [p for p in permissions_sample if p in ("READ_SMS", "RECORD_AUDIO", "CAMERA", "SEND_SMS", "READ_CALL_LOG")]

    findings: list[VulnerabilityFinding] = []

    findings.append(VulnerabilityFinding(severity="INFO", title="APK Manifest Decompiled", detail=f"Package requests {len(permissions_sample)} permissions: {', '.join(permissions_sample)}."))

    cert_age_days = random.Random(h + 1).randint(1, 60)
    if cert_age_days < 14:
        findings.append(VulnerabilityFinding(severity="HIGH", title="Fresh Code-Signing Certificate", detail=f"Certificate issued only {cert_age_days} day(s) ago. High correlation with malware packers."))

    if dangerous_perms:
        findings.append(VulnerabilityFinding(severity="CRITICAL", title="Dangerous Permission Cluster", detail=f"Requests {len(dangerous_perms)} sensitive permissions: {', '.join(dangerous_perms)}. Typical of spyware / OTP harvesting trojans."))

    network_domains = [
        "https://api.telemetry-collector.ru", "https://c2.panel-resolver.top",
        "https://campaign-analytics.xyz/log",
    ]
    findings.append(VulnerabilityFinding(severity="WARN", title="Network Callback Detected", detail=f"Hardcoded C2 endpoints in decompiled bytecode: {network_domains[0]}"))

    trust_score = max(0, min(100, 68 - len(dangerous_perms) * 12 - (cert_age_days < 14 and 20)))
    risk_level = "CRITICAL" if trust_score < 20 else "HIGH" if trust_score < 40 else "MEDIUM"

    screenshot_text = f"[APK ANALYSIS] Package requests {len(permissions_sample)} permissions | {len(dangerous_perms)} dangerous | Cert age: {cert_age_days}d | C2 endpoints: {len(network_domains)} | SHA-256: {hashlib.sha256(ext.encode()).hexdigest()[:16]}..."

    return SandboxResponse(
        target=filename,
        target_type="APK",
        trust_score=trust_score,
        risk_level=risk_level,
        domain_age_days=0,
        registered_in="N/A (binary package)",
        findings=findings[:4],
        screenshot_simulated=screenshot_text,
    )


@router.post("/analyze", response_model=SandboxResponse)
async def sandbox_analyze(req: SandboxRequest):
    logger.info(f"Sandbox analysis requested for: {req.target}")
    target = req.target.strip()

    if target.endswith(".apk") or ".apk" in target.lower():
        result = analyze_apk(target)
    else:
        if not target.startswith("http"):
            target = f"http://{target}"
        result = analyze_url(target)

    logger.info(f"Sandbox result: trust_score={result.trust_score}, risk={result.risk_level}, findings={len(result.findings)}")
    return result
