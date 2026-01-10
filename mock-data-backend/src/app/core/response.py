from pydantic import BaseModel
from typing import Any, Optional
import uuid

class ApiResponse(BaseModel):
    success: bool
    data: Optional[Any] = None
    error: Optional[str] = None
    request_id: Optional[str] = None

def ok(data: Any = None) -> ApiResponse:
    return ApiResponse(
        success=True,
        data=data,
        request_id=str(uuid.uuid4())
    )

def fail(error: str) -> ApiResponse:
    return ApiResponse(
        success=False,
        error=error,
        request_id=str(uuid.uuid4())
    )