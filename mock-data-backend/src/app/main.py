from fastapi import FastAPI
from pydantic import BaseModel
from typing import Any
import uuid

app = FastAPI(
    title="Mock Data Generator",
    version="0.0.1"
)

class ApiResponse(BaseModel):
    success: bool
    data: Any | None = None
    error: str | None = None
    request_id: str | None = None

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

@app.get("/health", response_model=ApiResponse)
def health():
    return ok({"status": "UP"})