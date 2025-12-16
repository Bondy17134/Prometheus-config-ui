from pydantic import BaseModel
from typing import List, Dict, Optional, Any


class GlobalConfig(BaseModel):
    scrape_interval: str
    evaluation_interval: str
    scrape_timeout: str


class StaticConfig(BaseModel):
    targets: List[str]
    labels: Optional[Dict[str, str]] = None


class FileSdConfig(BaseModel):
    files: List[str]


class RelabelConfig(BaseModel):
    source_labels: Optional[List[str]] = None
    target_label: Optional[str] = None
    regex: Optional[str] = None
    replacement: Optional[str] = None
    action: Optional[str] = None


class ScrapeConfig(BaseModel):
    job_name: str
    scrape_interval: Optional[str] = None
    scrape_timeout: Optional[str] = None
    metrics_path: Optional[str] = None
    scheme: Optional[str] = None
    static_configs: Optional[List[StaticConfig]] = None
    file_sd_configs: Optional[List[FileSdConfig]] = None
    relabel_configs: Optional[List[Any]] = None
    params: Optional[Dict[str, List[str]]] = None


class PrometheusConfig(BaseModel):
    global_config: GlobalConfig
    scrape_configs: List[ScrapeConfig]
    alerting: Optional[Any] = None
    rule_files: Optional[List[str]] = None


class JobSummary(BaseModel):
    name: str
    target_count: int
    scrape_interval: Optional[str] = None


class ConfigSummary(BaseModel):
    total_jobs: int
    total_targets: int
    jobs: List[JobSummary]
