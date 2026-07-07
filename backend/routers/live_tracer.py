import re

import httpx
from fastapi import APIRouter, HTTPException
from loguru import logger
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1", tags=["Live Payment Tracing"])

IFSC_REGEX = re.compile(r"^[A-Z]{4}0[A-Z0-9]{6}$")


class LiveTraceRequest(BaseModel):
    query_string: str = Field(..., min_length=1, description="Transaction routing code or IFSC")


class LiveTraceResponse(BaseModel):
    ifsc: str
    bank: str
    branch: str
    centre: str
    district: str
    state: str
    address: str


def extract_ifsc(raw: str) -> str | None:
    cleaned = raw.strip().upper()
    m = IFSC_REGEX.search(cleaned)
    if m:
        return m.group(0)
    if len(cleaned) == 11 and cleaned.startswith(("SBIN", "HDFC", "ICIC", "UTIB", "KKBK", "YESB", "PUNB", "BARB", "CANB", "UBIN", "IDFB", "ALLA", "ORBC", "SYNB", "CORP", "IOBA", "BOI", "CNRB", "BDBL", "FDRL", "INDB", "JAKA", "KARB", "MAHB", "PSIB", "SBBJ", "SBHY", "SBMY", "SBTN", "UCBA", "UCOB", "UNION", "VIJB")):
        return cleaned
    m2 = re.search(r"[A-Z]{4}0[A-Z0-9]{6}", cleaned)
    if m2:
        return m2.group(0)
    return None


@router.post("/live-trace", response_model=LiveTraceResponse)
async def live_trace(req: LiveTraceRequest):
    logger.info(f"Live trace request: {req.query_string}")

    ifsc = extract_ifsc(req.query_string)
    if not ifsc:
        logger.warning(f"Could not extract valid IFSC from: {req.query_string}")
        raise HTTPException(
            status_code=404,
            detail="Node could not be geographically triangulated. Invalid routing code.",
        )

    url = f"https://ifsc.razorpay.com/{ifsc}"
    logger.info(f"Querying Razorpay IFSC API: {url}")

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url)
    except httpx.RequestError as e:
        logger.error(f"HTTP request to Razorpay failed: {e}")
        raise HTTPException(status_code=502, detail="External routing service unreachable.")

    if resp.status_code == 404:
        logger.warning(f"IFSC not found by Razorpay API: {ifsc}")
        raise HTTPException(
            status_code=404,
            detail="Node could not be geographically triangulated. Invalid routing code.",
        )

    if resp.status_code != 200:
        logger.error(f"Razorpay API returned status {resp.status_code}: {resp.text}")
        raise HTTPException(status_code=502, detail="External routing service error.")

    data = resp.json()
    logger.success(f"Resolved {ifsc} -> {data.get('BANK', '?')} / {data.get('BRANCH', '?')} in {data.get('STATE', '?')}")

    return LiveTraceResponse(
        ifsc=ifsc,
        bank=data.get("BANK", "Unknown"),
        branch=data.get("BRANCH", "Unknown"),
        centre=data.get("CENTRE", "Unknown"),
        district=data.get("DISTRICT", "Unknown"),
        state=data.get("STATE", "Unknown"),
        address=data.get("ADDRESS", "Unknown"),
    )
