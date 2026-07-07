from fastapi import APIRouter, UploadFile, File
from loguru import logger

from models.schemas import TranscriptRequest, TranscriptAnalysis, CurrencyAnalysis
from services.ml_service import predict as ml_predict
from services.llm_service import analyze_transcript as llm_analyze, analyze_currency

router = APIRouter(prefix="/api/v1/citizen", tags=["Citizen"])

@router.post("/analyze-audio-transcript", response_model=TranscriptAnalysis)
async def analyze_audio_transcript(request: TranscriptRequest):
    logger.info(f"Analyzing transcript ({len(request.text)} chars)")

    result = ml_predict(request.text)

    confidence = result.get("confidence_score", 0)
    if 40 <= confidence <= 70:
        logger.info(f"ML confidence {confidence}% in uncertain range — consulting LLM for refinement")
        try:
            llm_result = await llm_analyze(request.text)
            if llm_result.get("confidence_score", 0) > 85:
                logger.info(f"LLM overrides ML — using LLM result")
                result = llm_result
        except Exception as e:
            logger.warning(f"LLM refinement failed: {e}")

    logger.success(f"Transcript analysis: is_scam={result.get('is_scam')}, "
                   f"confidence={result.get('confidence_score')}%")

    return TranscriptAnalysis(**result)

@router.post("/analyze-currency", response_model=CurrencyAnalysis)
async def analyze_currency_endpoint(file: UploadFile = File(...)):
    logger.info(f"Analyzing currency image: {file.filename}")
    result = await analyze_currency(file.filename or "unknown")

    logger.success(f"Currency analysis: is_counterfeit={result.get('is_counterfeit')}, "
                   f"confidence={result.get('confidence_score')}%")

    return CurrencyAnalysis(**result)
