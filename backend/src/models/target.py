from pydantic import BaseModel, Field, IPvAnyAddress
from typing import Optional


class Target(BaseModel):
    targets: list[str]
    labels: dict[str, str]


class NodeTarget(BaseModel):
    hostname: str = Field(..., min_length=1, description="Server hostname")
    ip_address: str = Field(..., description="Server IP address")
    port: int = Field(default=9100, ge=1, le=65535, description="Node exporter port")
    client: str = Field(..., min_length=1, description="Client name")
    connection_type: Optional[str] = Field(None, description="Connection type (5G, 4G, NBN, Fiber, ADSL, Ethernet)")
    primary_backup: Optional[str] = Field(None, description="Primary or Backup connection")


class WindowsTarget(BaseModel):
    hostname: str = Field(..., min_length=1, description="Server hostname")
    ip_address: str = Field(..., description="Server IP address")
    port: int = Field(default=9182, ge=1, le=65535, description="Windows exporter port")
    client: str = Field(..., min_length=1, description="Client name")
    connection_type: Optional[str] = Field(None, description="Connection type (5G, 4G, NBN, Fiber, ADSL, Ethernet)")
    primary_backup: Optional[str] = Field(None, description="Primary or Backup connection")


class BlackboxTarget(BaseModel):
    link_name: str = Field(..., min_length=1, description="Link/client name")
    ip_address: str = Field(..., description="IP address to probe")
    client_name: Optional[str] = Field(None, description="Optional client name")
    connection_type: Optional[str] = Field(None, description="Connection type (5G, 4G, NBN, Fiber, ADSL, Ethernet)")
    primary_backup: Optional[str] = Field(None, description="Primary or Backup connection")


class ThreeCXTarget(BaseModel):
    hostname: str = Field(..., min_length=1, description="3CX hostname/FQDN")
    display_name: str = Field(..., min_length=1, description="Display name")
    port: int = Field(default=9100, ge=1, le=65535, description="Exporter port")
    detailed: bool = Field(default=False, description="Use detailed metrics")


class FortigateTarget(BaseModel):
    ip_address: str = Field(..., description="Fortigate IP address")
    port: int = Field(default=5555, ge=1, le=65535, description="Fortigate exporter port")
    hostname: str = Field(..., min_length=1, description="Hostname/display name")
    client: str = Field(..., min_length=1, description="Client name")
