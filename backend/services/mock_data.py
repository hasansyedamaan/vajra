import random
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, List

from database import SessionLocal, FraudRing, ScamReport, BankAccount, PhoneNumber

SCAM_TYPES = [
    "Digital Arrest Scam",
    "CBI Impersonation",
    "Customs Seizure Fraud",
    "KYC Update Scam",
    "Loan Approval Fraud",
    "Courier Seizure Scam",
]

LOCATIONS = [
    "Mumbai, MH", "Delhi, DL", "Bangalore, KA", "Hyderabad, TG",
    "Chennai, TN", "Kolkata, WB", "Pune, MH", "Ahmedabad, GJ",
    "Jaipur, RJ", "Lucknow, UP", "Chandigarh, PB", "Bhopal, MP",
]

def get_stats() -> Dict[str, Any]:
    db = SessionLocal()
    try:
        total_reports = db.query(ScamReport).count()
        resolved = db.query(ScamReport).filter(ScamReport.status == "resolved").count()
        active_rings = db.query(FraudRing).count()
        total_amount = db.query(ScamReport.amount_involved).all()
        total_amount_sum = sum(a[0] for a in total_amount if a[0]) if total_amount else 0

        return {
            "total_threats_neutralized": resolved,
            "active_fraud_rings": active_rings,
            "money_saved_today": round(total_amount_sum * 0.35, 2),
            "active_alerts": db.query(ScamReport).filter(ScamReport.status == "open").count(),
            "arrest_warrants_drafted": resolved * 2 + random.randint(0, 5),
            "fake_notes_flagged": random.randint(12, 45),
        }
    finally:
        db.close()

def get_graph_data() -> Dict[str, Any]:
    db = SessionLocal()
    try:
        rings = db.query(FraudRing).all()
        reports = db.query(ScamReport).order_by(ScamReport.reported_at.desc()).limit(20).all()
        accounts = db.query(BankAccount).all()
        phones = db.query(PhoneNumber).all()

        nodes = []
        edges = []
        node_ids = set()

        def add_node(nid: str, label: str, ntype: str, risk: str = None, status: str = None):
            if nid not in node_ids:
                node_ids.add(nid)
                node = {"id": nid, "label": label, "type": ntype}
                if risk:
                    node["risk"] = risk
                if status:
                    node["status"] = status
                nodes.append(node)

        for ring in rings:
            rid = f"ring-{ring.id}"
            add_node(rid, ring.name, "Fraud Ring", ring.threat_level)

            for upi in ring.upi_ids:
                uid = f"upi-{upi}"
                add_node(uid, upi, "Bank Account", "critical" if ring.threat_level == "critical" else "high", "active")
                edges.append({"source": rid, "target": uid, "label": "controls", "weight": 0.9})

            for phone in ring.phone_numbers:
                pid = f"phone-{phone}"
                add_node(pid, phone, "Phone Number", "critical" if ring.threat_level == "critical" else "high")
                edges.append({"source": rid, "target": pid, "label": "uses", "weight": 0.8})

        for report in reports:
            vid = f"victim-{report.id}"
            add_node(vid, report.victim_name, "Victim", "medium", report.status)
            if report.fraud_ring_id:
                rid = f"ring-{report.fraud_ring_id}"
                if rid in node_ids:
                    edges.append({"source": rid, "target": vid, "label": "targets", "weight": 0.7})

        return {"nodes": nodes, "edges": edges}
    finally:
        db.close()

def freeze_account(upi_id: str) -> Dict[str, Any]:
    db = SessionLocal()
    try:
        account = db.query(BankAccount).filter(BankAccount.upi_id == upi_id).first()
        if account:
            account.status = "frozen"
            db.commit()
            return {"success": True, "message": f"Account {upi_id} frozen successfully", "upi_id": upi_id, "status": "frozen"}
        return {"success": False, "message": f"Account {upi_id} not found", "upi_id": upi_id, "status": "unknown"}
    finally:
        db.close()

def generate_live_alert() -> Dict[str, Any]:
    scam_type = random.choice(SCAM_TYPES)
    location = random.choice(LOCATIONS)
    confidence = round(random.uniform(72, 99), 1)
    amount = round(random.uniform(10000, 800000), 2)
    severity = "critical" if confidence > 92 else "high" if confidence > 82 else "medium"

    return {
        "id": str(uuid.uuid4()),
        "type": scam_type,
        "location": location,
        "confidence": confidence,
        "amount": amount,
        "description": f"{scam_type} detected in {location}. Confidence: {confidence}%. Amount involved: Rs {amount:,.2f}.",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "severity": severity,
    }
