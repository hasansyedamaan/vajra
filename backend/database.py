import os
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, Boolean, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timezone

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./vajra.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class FraudRing(Base):
    __tablename__ = "fraud_rings"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone_numbers = Column(JSON, default=list)
    upi_ids = Column(JSON, default=list)
    locations = Column(JSON, default=list)
    threat_level = Column(String, default="high")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class ScamReport(Base):
    __tablename__ = "scam_reports"
    id = Column(Integer, primary_key=True, index=True)
    victim_name = Column(String, nullable=False)
    victim_phone = Column(String)
    scam_type = Column(String)
    amount_involved = Column(Float, default=0.0)
    description = Column(Text)
    status = Column(String, default="open")
    confidence_score = Column(Float, default=0.0)
    fraud_ring_id = Column(Integer, nullable=True)
    location_lat = Column(Float, nullable=True)
    location_lng = Column(Float, nullable=True)
    reported_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class BankAccount(Base):
    __tablename__ = "bank_accounts"
    id = Column(Integer, primary_key=True, index=True)
    upi_id = Column(String, unique=True, nullable=False)
    account_holder = Column(String)
    bank_name = Column(String)
    status = Column(String, default="active")
    fraud_ring_id = Column(Integer, nullable=True)
    flagged_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class PhoneNumber(Base):
    __tablename__ = "phone_numbers"
    id = Column(Integer, primary_key=True, index=True)
    number = Column(String, unique=True, nullable=False)
    is_spoofed = Column(Boolean, default=True)
    carrier = Column(String)
    fraud_ring_id = Column(Integer, nullable=True)
    flagged_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
