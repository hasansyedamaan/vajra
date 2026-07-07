from fastapi import APIRouter, HTTPException
from loguru import logger

from models.schemas import DashboardStats, GraphData, FreezeRequest, FreezeResponse
from services.mock_data import get_stats, get_graph_data, freeze_account

router = APIRouter(prefix="/api/v1/lea", tags=["Law Enforcement"])

@router.get("/dashboard-stats", response_model=DashboardStats)
async def dashboard_stats():
    logger.info("Fetching dashboard statistics")
    stats = get_stats()
    logger.success(f"Dashboard stats: {stats['active_fraud_rings']} active rings, "
                   f"{stats['total_threats_neutralized']} threats neutralized")
    return DashboardStats(**stats)

@router.get("/graph-data", response_model=GraphData)
async def graph_data():
    logger.info("Fetching network graph data")
    data = get_graph_data()
    logger.success(f"Graph data: {len(data['nodes'])} nodes, {len(data['edges'])} edges")
    return GraphData(**data)

@router.post("/freeze-account", response_model=FreezeResponse)
async def freeze_account_endpoint(request: FreezeRequest):
    logger.info(f"Freeze account request: {request.upi_id}")
    result = freeze_account(request.upi_id)

    if not result["success"]:
        logger.warning(f"Account not found: {request.upi_id}")
        raise HTTPException(status_code=404, detail=result["message"])

    logger.success(f"Account frozen: {request.upi_id}")
    return FreezeResponse(**result)
