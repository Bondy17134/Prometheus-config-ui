from fastapi import APIRouter, HTTPException
from src.services.config import PrometheusConfigService
from src.models.config import PrometheusConfig, ConfigSummary, ScrapeConfig
from typing import List

router = APIRouter()


@router.get("/config", response_model=PrometheusConfig)
async def get_config():
    """Get full Prometheus configuration"""
    try:
        service = PrometheusConfigService()
        return service.get_config()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/config/summary", response_model=ConfigSummary)
async def get_config_summary():
    """Get configuration summary with job and target counts"""
    try:
        service = PrometheusConfigService()
        return service.get_summary()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/jobs", response_model=List[ScrapeConfig])
async def get_jobs():
    """Get all scrape job configurations"""
    try:
        service = PrometheusConfigService()
        config = service.get_config()
        return config.scrape_configs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/jobs/{job_name}", response_model=ScrapeConfig)
async def get_job(job_name: str):
    """Get specific job configuration"""
    try:
        service = PrometheusConfigService()
        job = service.get_job(job_name)
        if not job:
            raise HTTPException(status_code=404, detail=f"Job '{job_name}' not found")
        return job
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
