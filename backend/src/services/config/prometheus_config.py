import os
from pathlib import Path
from typing import List, Optional, Dict, Any
from ruamel.yaml import YAML
from src.models.config import PrometheusConfig, GlobalConfig, ScrapeConfig, ConfigSummary, JobSummary
from src.config import settings


class PrometheusConfigService:
    def __init__(self):
        self.config_path = Path(settings.git_repo_path) / "prometheus.yml"
        self.yaml = YAML()
        self.yaml.preserve_quotes = True
        self.yaml.default_flow_style = False
        self.yaml.width = 4096  # Prevent line wrapping
        self._config_data: Optional[Dict[str, Any]] = None

    def load(self) -> Dict[str, Any]:
        """Load prometheus.yml and return raw dict"""
        if not self.config_path.exists():
            raise FileNotFoundError(f"Config file not found: {self.config_path}")

        with open(self.config_path, 'r') as f:
            self._config_data = self.yaml.load(f)

        return self._config_data

    def save(self, config_data: Dict[str, Any]) -> None:
        """Save config data to prometheus.yml preserving comments"""
        with open(self.config_path, 'w') as f:
            self.yaml.dump(config_data, f)
        self._config_data = config_data

    def get_config(self) -> PrometheusConfig:
        """Get parsed Prometheus configuration"""
        data = self.load()

        global_config = GlobalConfig(
            scrape_interval=data['global'].get('scrape_interval', '30s'),
            evaluation_interval=data['global'].get('evaluation_interval', '30s'),
            scrape_timeout=data['global'].get('scrape_timeout', '25s')
        )

        scrape_configs = []
        for job in data.get('scrape_configs', []):
            scrape_config = ScrapeConfig(
                job_name=job['job_name'],
                scrape_interval=job.get('scrape_interval'),
                scrape_timeout=job.get('scrape_timeout'),
                metrics_path=job.get('metrics_path'),
                scheme=job.get('scheme'),
                static_configs=job.get('static_configs'),
                file_sd_configs=job.get('file_sd_configs'),
                relabel_configs=job.get('relabel_configs'),
                params=job.get('params')
            )
            scrape_configs.append(scrape_config)

        return PrometheusConfig(
            global_config=global_config,
            scrape_configs=scrape_configs,
            alerting=data.get('alerting'),
            rule_files=data.get('rule_files')
        )

    def get_job(self, job_name: str) -> Optional[ScrapeConfig]:
        """Get a specific job configuration"""
        config = self.get_config()
        for job in config.scrape_configs:
            if job.job_name == job_name:
                return job
        return None

    def get_summary(self) -> ConfigSummary:
        """Get configuration summary with job and target counts"""
        config = self.get_config()
        jobs = []
        total_targets = 0

        for job in config.scrape_configs:
            target_count = 0

            # Count static targets
            if job.static_configs:
                for static_config in job.static_configs:
                    target_count += len(static_config.targets)

            # Count file-based targets (we'll load the files)
            if job.file_sd_configs:
                for file_sd in job.file_sd_configs:
                    for file_path in file_sd.files:
                        full_path = Path(settings.git_repo_path) / file_path.lstrip("/etc/prometheus/")
                        if full_path.exists():
                            import json
                            try:
                                with open(full_path, 'r') as f:
                                    file_targets = json.load(f)
                                    if isinstance(file_targets, list):
                                        target_count += len(file_targets)
                            except:
                                pass

            total_targets += target_count

            jobs.append(JobSummary(
                name=job.job_name,
                target_count=target_count,
                scrape_interval=job.scrape_interval
            ))

        return ConfigSummary(
            total_jobs=len(config.scrape_configs),
            total_targets=total_targets,
            jobs=jobs
        )

    def add_blackbox_target(self, target_string: str) -> None:
        """Add a target to the blackbox job (format: Name/IP)"""
        data = self.load()

        # Find blackbox job
        blackbox_job = None
        for job in data.get('scrape_configs', []):
            if job['job_name'] == 'blackbox':
                blackbox_job = job
                break

        if not blackbox_job:
            raise ValueError("Blackbox job not found in prometheus.yml")

        # Ensure static_configs exists
        if 'static_configs' not in blackbox_job:
            blackbox_job['static_configs'] = [{'targets': []}]

        # Add target to first static_config
        if 'targets' not in blackbox_job['static_configs'][0]:
            blackbox_job['static_configs'][0]['targets'] = []

        # Check for duplicates
        existing_targets = blackbox_job['static_configs'][0]['targets']
        if target_string in existing_targets:
            raise ValueError(f"Target {target_string} already exists")

        # Add the new target
        blackbox_job['static_configs'][0]['targets'].append(target_string)

        # Save the configuration
        self.save(data)

    def remove_blackbox_target(self, target_string: str) -> None:
        """Remove a target from the blackbox job"""
        data = self.load()

        # Find blackbox job
        blackbox_job = None
        for job in data.get('scrape_configs', []):
            if job['job_name'] == 'blackbox':
                blackbox_job = job
                break

        if not blackbox_job:
            raise ValueError("Blackbox job not found")

        # Remove target
        if 'static_configs' in blackbox_job:
            for static_config in blackbox_job['static_configs']:
                if 'targets' in static_config and target_string in static_config['targets']:
                    static_config['targets'].remove(target_string)
                    self.save(data)
                    return

        raise ValueError(f"Target {target_string} not found")

    def get_blackbox_targets(self) -> List[str]:
        """Get all blackbox targets"""
        job = self.get_job('blackbox')
        if not job or not job.static_configs:
            return []

        targets = []
        for static_config in job.static_configs:
            targets.extend(static_config.targets)

        return targets
