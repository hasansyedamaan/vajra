import os
import asyncio
import json
import random
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from loguru import logger
import uvicorn

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from seed import seed_database
from database import init_db
from routers.citizen import router as citizen_router
from routers.lea import router as lea_router
from routers.live_tracer import router as live_tracer_router
from app.api.llm import router as llm_router
from app.api.sandbox import router as sandbox_router
from app.api.analytics import router as analytics_router
from services.mock_data import generate_live_alert
from services.ml_service import load_model

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "model.joblib")

LIVE_ALERT_INTERVAL = int(os.getenv("LIVE_ALERT_INTERVAL", "30"))

def ensure_model():
    if not os.path.exists(MODEL_PATH):
        logger.info("ML model not found. Running training pipeline...")
        from train_model import train_and_save
        train_and_save(force=True)
    else:
        logger.info("ML model found. Loading...")
        load_model()

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database and seeding data...")
    init_db()
    seed_database()
    ensure_model()
    logger.info("Project Vajra backend ready!")
    yield
    logger.info("Shutting down Project Vajra backend...")

app = FastAPI(
    title="Project Vajra - Digital Public Safety Intelligence",
    description="Backend for the Digital Public Safety Intelligence platform. "
                "Bridges citizen reporting with Law Enforcement Command Center.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(citizen_router)
app.include_router(lea_router)
app.include_router(live_tracer_router)
app.include_router(llm_router)
app.include_router(sandbox_router)
app.include_router(analytics_router)

connected_clients = set()

@app.get("/")
async def root():
    return {
        "service": "Project Vajra API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "citizen": "/api/v1/citizen/",
            "lea": "/api/v1/lea/",
            "llm-chat": "/api/v1/llm/chat",
            "websocket": "/ws/alerts",
        },
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

async def broadcast_alert(alert: dict):
    disconnected = set()
    for client in connected_clients:
        try:
            await client.send_json(alert)
        except Exception:
            disconnected.add(client)
    connected_clients.difference_update(disconnected)

async def alert_broadcaster():
    while True:
        await asyncio.sleep(LIVE_ALERT_INTERVAL)
        alert = generate_live_alert()
        logger.info(f"Broadcasting live alert: {alert['type']} at {alert['location']} "
                    f"(confidence: {alert['confidence']}%)")
        await broadcast_alert(alert)

@app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    await websocket.accept()
    connected_clients.add(websocket)
    logger.info(f"WebSocket client connected. Total clients: {len(connected_clients)}")

    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        connected_clients.discard(websocket)
        logger.info(f"WebSocket client disconnected. Total clients: {len(connected_clients)}")
    except Exception as e:
        connected_clients.discard(websocket)
        logger.warning(f"WebSocket error: {e}")

@app.on_event("startup")
async def startup():
    asyncio.create_task(alert_broadcaster())

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )
