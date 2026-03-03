from datetime import datetime

from pydantic import BaseModel, Field


class MemoryCreate(BaseModel):
    user_id: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1, max_length=4000)


class MemoryRead(BaseModel):
    id: int
    user_id: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class SearchResponse(BaseModel):
    results: list[MemoryRead]
