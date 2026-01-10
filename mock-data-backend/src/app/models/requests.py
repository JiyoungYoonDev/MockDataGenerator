from pydantic import BaseModel, Field

class GenerateRequest(BaseModel):
    templateJson: str = Field(..., description="JSON template as a string")
    count: int = Field(10, ge=1, le=10000, description="Number of records to generate")