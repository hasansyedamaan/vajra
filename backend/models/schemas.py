from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class TranscriptRequest(BaseModel):
    text: str

class TranscriptAnalysis(BaseModel):
    is_scam: bool
    confidence_score: float = Field(ge=0, le=100)
    flagged_keywords: List[str]
    scam_type: Optional[str] = None
    summary: Optional[str] = None

class CurrencyAnalysis(BaseModel):
    is_counterfeit: bool
    confidence_score: float = Field(ge=0, le=100)
    anomalies: List[str]
    notes: Optional[str] = None

class DashboardStats(BaseModel):
    total_threats_neutralized: int
    active_fraud_rings: int
    money_saved_today: float
    active_alerts: int
    arrest_warrants_drafted: int
    fake_notes_flagged: int

class NodeData(BaseModel):
    id: str
    label: str
    type: str
    risk: Optional[str] = None
    status: Optional[str] = None

class EdgeData(BaseModel):
    source: str
    target: str
    label: str
    weight: Optional[float] = None

class GraphData(BaseModel):
    nodes: List[NodeData]
    edges: List[EdgeData]

class FreezeRequest(BaseModel):
    upi_id: str

class FreezeResponse(BaseModel):
    success: bool
    message: str
    upi_id: str
    status: str

class AlertEvent(BaseModel):
    id: str
    type: str
    location: str
    confidence: float
    amount: float
    description: str
    timestamp: str
    severity: str
