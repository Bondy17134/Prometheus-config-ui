from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Git Configuration
    git_repo_path: str = "C:/repos/Grafana"
    git_user_name: str = "Prometheus UI"
    git_user_email: str = "prometheus-ui@company.com"

    # API Configuration
    api_host: str = "0.0.0.0"
    api_port: int = 3000
    api_reload: bool = True

    # CORS Configuration
    cors_origins: str = "http://localhost:5173,http://localhost:5174,http://localhost:3000"

    # Promtool Configuration
    promtool_path: str = "promtool"

    class Config:
        env_file = ".env"
        case_sensitive = False

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]


settings = Settings()
