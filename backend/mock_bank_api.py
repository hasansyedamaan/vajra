import asyncio
import random
from datetime import datetime, timezone

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── In-Memory Mock Ledger Database ──

MOCK_LEDGER_DB: dict[str, dict] = {
    "UTR-9999-DARREST": {
        "payment_id": "UTR-9999-DARREST",
        "bank_name": "State Bank of India",
        "branch_name": "Noida Sector 18 Cyber Node",
        "ifsc_code": "SBIN0003125",
        "state": "Uttar Pradesh",
        "city": "Noida",
        "pincode": "201301",
        "risk_level": "CRITICAL",
        "threat_reason": "Destination account linked to 14 recent Section 66D IT Act (Digital Arrest) FIRs.",
        "coordinates": {"lat": 28.5703, "lng": 77.3218},
    },
    "UTR-1111-SAFE": {
        "payment_id": "UTR-1111-SAFE",
        "bank_name": "HDFC Bank",
        "branch_name": "Banjara Hills Premium Branch",
        "ifsc_code": "HDFC0000042",
        "state": "Telangana",
        "city": "Hyderabad",
        "pincode": "500034",
        "risk_level": "LOW",
        "threat_reason": "Account verified. Standard retail profile.",
        "coordinates": {"lat": 17.4156, "lng": 78.4347},
    },
    "UTR-5555-FICN": {
        "payment_id": "UTR-5555-FICN",
        "bank_name": "ICICI Bank",
        "branch_name": "Agra Commercial Branch",
        "ifsc_code": "ICIC0000174",
        "state": "Uttar Pradesh",
        "city": "Agra",
        "pincode": "282001",
        "risk_level": "HIGH",
        "threat_reason": "Frequent micro-deposits flagged. Geolocation matches high-density FICN (Fake Indian Currency Note) circulation zones.",
        "coordinates": {"lat": 27.1767, "lng": 78.0081},
    },
}

# ── Fallback data pools for unknown payment IDs ──

SAFE_BANKS = [
    {"bank_name": "Canara Bank", "ifsc_prefix": "CANB"},
    {"bank_name": "Bank of Baroda", "ifsc_prefix": "BARB"},
    {"bank_name": "Axis Bank", "ifsc_prefix": "UTIB"},
    {"bank_name": "Kotak Mahindra Bank", "ifsc_prefix": "KKBK"},
    {"bank_name": "Yes Bank", "ifsc_prefix": "YESB"},
    {"bank_name": "IndusInd Bank", "ifsc_prefix": "INDB"},
    {"bank_name": "Punjab National Bank", "ifsc_prefix": "PUNB"},
    {"bank_name": "Union Bank of India", "ifsc_prefix": "UBIN"},
]

SAFE_CITIES = [
    {"city": "Chennai", "state": "Tamil Nadu", "pincode": "600001", "lat": 13.0827, "lng": 80.2707},
    {"city": "Kolkata", "state": "West Bengal", "pincode": "700001", "lat": 22.5726, "lng": 88.3639},
    {"city": "Ahmedabad", "state": "Gujarat", "pincode": "380001", "lat": 23.0225, "lng": 72.5714},
    {"city": "Pune", "state": "Maharashtra", "pincode": "411001", "lat": 18.5204, "lng": 73.8567},
    {"city": "Jaipur", "state": "Rajasthan", "pincode": "302001", "lat": 26.9124, "lng": 75.7873},
    {"city": "Lucknow", "state": "Uttar Pradesh", "pincode": "226001", "lat": 26.8467, "lng": 80.9462},
    {"city": "Bhopal", "state": "Madhya Pradesh", "pincode": "462001", "lat": 23.2599, "lng": 77.4126},
    {"city": "Chandigarh", "state": "Chandigarh", "pincode": "160001", "lat": 30.7333, "lng": 76.7794},
]

SAFE_REASONS = [
    "Account verified. Standard retail profile.",
    "No suspicious activity detected in last 90 days.",
    "Regular salary account. KYC compliant.",
    "Verified merchant account. Transaction within normal pattern.",
    "Account cleared by routine AML screening.",
]


def generate_safe_fallback(payment_id: str) -> dict:
    bank = random.choice(SAFE_BANKS)
    city = random.choice(SAFE_CITIES)
    branch_suffixes = ["Main Branch", "Commercial Branch", "Retail Branch", "Sector Office", "Corporate Branch"]
    return {
        "payment_id": payment_id,
        "bank_name": bank["bank_name"],
        "branch_name": f"{city['city']} {random.choice(branch_suffixes)}",
        "ifsc_code": f"{bank['ifsc_prefix']}0{random.randint(100000, 999999)}",
        "state": city["state"],
        "city": city["city"],
        "pincode": city["pincode"],
        "risk_level": "LOW",
        "threat_reason": random.choice(SAFE_REASONS),
        "coordinates": {"lat": city["lat"], "lng": city["lng"]},
    }


# ── Pydantic Models ──

class PaymentTraceRequest(BaseModel):
    payment_id: str


class PaymentTraceResponse(BaseModel):
    payment_id: str
    bank_name: str
    branch_name: str
    ifsc_code: str
    state: str
    city: str
    pincode: str
    risk_level: str
    threat_reason: str
    coordinates: dict


class TraceErrorResponse(BaseModel):
    error: str
    detail: str


# ── FastAPI App ──

app = FastAPI(
    title="Project Vajra - Mock Banking / NPCI Trace API",
    description="Simulates National Financial Switch UTR tracking for hackathon demonstrations.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "mock-bank-api", "timestamp": datetime.now(timezone.utc).isoformat()}


@app.post("/api/v1/trace-payment", response_model=PaymentTraceResponse)
async def trace_payment(req: PaymentTraceRequest):
    await asyncio.sleep(1.5)

    tid = req.payment_id.strip().upper()

    if tid in MOCK_LEDGER_DB:
        return MOCK_LEDGER_DB[tid]

    return generate_safe_fallback(tid)


if __name__ == "__main__":
    uvicorn.run(
        "mock_bank_api:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info",
    )
