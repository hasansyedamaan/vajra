import random
import uuid
from datetime import datetime, timedelta, timezone
from database import SessionLocal, init_db, FraudRing, ScamReport, BankAccount, PhoneNumber

FRAUD_RINGS = [
    {
        "name": "Neo Cyber Syndicate",
        "phone_numbers": ["+91-9876543210", "+91-9988776655", "+91-9123456780"],
        "upi_ids": ["paytm@neo", "gpay@cybercorp", "phonepe@syndicate"],
        "locations": [{"lat": 28.7041, "lng": 77.1025}, {"lat": 28.6129, "lng": 77.2295}],
    },
    {
        "name": "Dark Wire Network",
        "phone_numbers": ["+91-8765432109", "+91-8877665544"],
        "upi_ids": ["paytm@darkwire", "gpay@wirenet"],
        "locations": [{"lat": 19.0760, "lng": 72.8777}, {"lat": 19.1136, "lng": 72.8697}],
    },
    {
        "name": "Phantom Collectives",
        "phone_numbers": ["+91-7654321098", "+91-7766554433", "+91-7012345678"],
        "upi_ids": ["paytm@phantom", "gpay@collective", "phonepe@phantomx"],
        "locations": [{"lat": 12.9716, "lng": 77.5946}, {"lat": 12.9344, "lng": 77.6101}],
    },
    {
        "name": "Crimson Digital Cartel",
        "phone_numbers": ["+91-6543210987", "+91-6655443322"],
        "upi_ids": ["paytm@crimson", "gpay@digitalcartel"],
        "locations": [{"lat": 22.5726, "lng": 88.3639}, {"lat": 22.5949, "lng": 88.3500}],
    },
    {
        "name": "Shadow Grid Alliance",
        "phone_numbers": ["+91-5432109876", "+91-5544332211", "+91-6123456789"],
        "upi_ids": ["paytm@shadowgrid", "gpay@shadow", "phonepe@gridalliance"],
        "locations": [{"lat": 13.0827, "lng": 80.2707}, {"lat": 13.0569, "lng": 80.2425}],
    },
]

SCAM_TYPES = [
    "Digital Arrest Scam",
    "CBI Impersonation",
    "Customs Seizure Fraud",
    "KYC Update Scam",
    "Loan Approval Fraud",
    "Courier Seizure Scam",
    "Energy Bill Fraud",
    "Insurance Refund Scam",
]

VICTIM_NAMES = [
    "Rajesh Kumar", "Priya Sharma", "Amit Singh", "Sneha Patel", "Vikram Reddy",
    "Ananya Gupta", "Rahul Verma", "Pooja Joshi", "Manish Tiwari", "Neha Kapoor",
    "Sunil Mehta", "Kavita Desai", "Arjun Nair", "Divya Malhotra", "Rohan Das",
    "Ishita Bose", "Deepak Chopra", "Anjali Iyer", "Suresh Pillai", "Lakshmi Nair",
]

INDIAN_CITIES = [
    ("Mumbai", 19.0760, 72.8777), ("Delhi", 28.7041, 77.1025),
    ("Bangalore", 12.9716, 77.5946), ("Hyderabad", 17.3850, 78.4867),
    ("Chennai", 13.0827, 80.2707), ("Kolkata", 22.5726, 88.3639),
    ("Pune", 18.5204, 73.8567), ("Ahmedabad", 23.0225, 72.5714),
    ("Jaipur", 26.9124, 75.7873), ("Lucknow", 26.8467, 80.9462),
]

def generate_phone():
    return f"+91-{random.randint(6000000000, 9999999999)}"

def generate_upi():
    prefix = random.choice(["paytm", "gpay", "phonepe", "amazonpay", "cred"])
    suffix = str(uuid.uuid4()).replace("-", "")[:8]
    return f"{prefix}@{suffix.lower()}"

def seed_database():
    init_db()
    db = SessionLocal()

    existing = db.query(FraudRing).count()
    if existing > 0:
        db.close()
        return

    for i, ring_data in enumerate(FRAUD_RINGS):
        ring = FraudRing(
            name=ring_data["name"],
            phone_numbers=ring_data["phone_numbers"],
            upi_ids=ring_data["upi_ids"],
            locations=ring_data["locations"],
            threat_level=random.choice(["critical", "high", "medium"]),
        )
        db.add(ring)
        db.flush()

        for phone in ring_data["phone_numbers"]:
            pn = PhoneNumber(
                number=phone,
                is_spoofed=True,
                carrier=random.choice(["Airtel", "Jio", "Vi", "BSNL"]),
                fraud_ring_id=ring.id,
            )
            db.add(pn)

        for upi in ring_data["upi_ids"]:
            ba = BankAccount(
                upi_id=upi,
                account_holder=f"Mule Account {ring.id}-{upi.split('@')[1][:4]}",
                bank_name=random.choice(["SBI", "HDFC", "ICICI", "Axis", "Kotak", "Yes Bank"]),
                status="active",
                fraud_ring_id=ring.id,
            )
            db.add(ba)

    now = datetime.now(timezone.utc)
    for i in range(50):
        city, lat, lng = random.choice(INDIAN_CITIES)
        report = ScamReport(
            victim_name=random.choice(VICTIM_NAMES),
            victim_phone=generate_phone(),
            scam_type=random.choice(SCAM_TYPES),
            amount_involved=round(random.uniform(5000, 500000), 2),
            description=f"Victim received a call from spoofed number claiming to be from police. "
                        f"Threatened with arrest if payment not made. Amount lost: Rs {random.randint(5000, 500000):,}.",
            status=random.choice(["open", "investigating", "resolved", "closed"]),
            confidence_score=round(random.uniform(65, 99), 1),
            fraud_ring_id=random.randint(1, 5),
            location_lat=lat + random.uniform(-0.05, 0.05),
            location_lng=lng + random.uniform(-0.05, 0.05),
            reported_at=now - timedelta(
                days=random.randint(0, 60),
                hours=random.randint(0, 23),
                minutes=random.randint(0, 59),
            ),
        )
        db.add(report)

    db.commit()
    db.close()

if __name__ == "__main__":
    seed_database()
    print("Database seeded successfully!")
