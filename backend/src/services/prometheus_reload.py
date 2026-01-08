"""
Prometheus Reload Service
Handles reloading Prometheus configuration via HTTP API
"""
import httpx
from typing import Optional
import logging

logger = logging.getLogger(__name__)


class PrometheusReloadService:
    """Service for reloading Prometheus configuration"""

    def __init__(self, prometheus_url: str = "http://localhost:9090"):
        """
        Initialize the Prometheus reload service

        Args:
            prometheus_url: Base URL of the Prometheus server
        """
        self.prometheus_url = prometheus_url.rstrip('/')
        self.reload_endpoint = f"{self.prometheus_url}/-/reload"

    async def reload_config(self) -> bool:
        """
        Trigger Prometheus to reload its configuration

        Returns:
            bool: True if reload was successful, False otherwise
        """
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(self.reload_endpoint)

                if response.status_code == 200:
                    logger.info("Prometheus configuration reloaded successfully")
                    return True
                else:
                    logger.error(
                        f"Failed to reload Prometheus config. "
                        f"Status: {response.status_code}, Response: {response.text}"
                    )
                    return False

        except httpx.RequestError as e:
            logger.error(f"Error connecting to Prometheus: {e}")
            return False
        except Exception as e:
            logger.error(f"Unexpected error during Prometheus reload: {e}")
            return False

    def reload_config_sync(self) -> bool:
        """
        Synchronous version of reload_config (for backwards compatibility)

        Returns:
            bool: True if reload was successful, False otherwise
        """
        import httpx

        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.post(self.reload_endpoint)

                if response.status_code == 200:
                    logger.info("Prometheus configuration reloaded successfully")
                    return True
                else:
                    logger.error(
                        f"Failed to reload Prometheus config. "
                        f"Status: {response.status_code}, Response: {response.text}"
                    )
                    return False

        except httpx.RequestError as e:
            logger.error(f"Error connecting to Prometheus: {e}")
            # Don't fail the operation if Prometheus is not available
            # The config was still updated successfully
            logger.warning("Prometheus reload failed but configuration was updated")
            return False
        except Exception as e:
            logger.error(f"Unexpected error during Prometheus reload: {e}")
            return False

    def reload(self) -> bool:
        """
        Alias for reload_config_sync for backwards compatibility

        Returns:
            bool: True if reload was successful, False otherwise
        """
        return self.reload_config_sync()
