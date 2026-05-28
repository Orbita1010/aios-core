from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


class SeriesFiscalBase(BaseModel):
    series_name: str = Field(..., max_length=20)
    document_type: str = Field(..., max_length=10)
    is_certified: bool = False
    certification_date: Optional[datetime] = None
    hash_control: Optional[str] = None


class SeriesFiscalCreate(SeriesFiscalBase):
    pass


class SeriesFiscalResponse(SeriesFiscalBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
