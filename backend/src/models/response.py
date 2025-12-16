from pydantic import BaseModel
from typing import Generic, TypeVar, Optional, List

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    success: bool
    data: Optional[T] = None
    message: Optional[str] = None
    errors: Optional[List[str]] = None


class ValidationResult(BaseModel):
    valid: bool
    errors: List[str] = []
    warnings: Optional[List[str]] = None
