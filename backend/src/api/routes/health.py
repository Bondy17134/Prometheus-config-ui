from fastapi import APIRouter, HTTPException
from src.services.validation import PromtoolValidator

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health check endpoint"""
    validator = PromtoolValidator()
    promtool_available = validator.check_promtool_installed()

    return {
        "status": "healthy",
        "promtool_available": promtool_available,
        "version": "1.0.0"
    }
