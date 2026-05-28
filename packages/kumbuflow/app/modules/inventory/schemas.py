from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class MovementType(str, Enum):
    IN = "IN"
    OUT = "OUT"
    ADJUST = "ADJUST"


class StockMovementBase(BaseModel):
    product_id: int
    movement_type: MovementType
    quantity: float = Field(..., gt=0)
    reference_type: Optional[str] = Field(None, max_length=40)
    reference_id: Optional[str] = Field(None, max_length=60)
    notes: Optional[str] = Field(None, max_length=255)


class StockMovementCreate(StockMovementBase):
    pass


class StockMovementResponse(StockMovementBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    moved_at: datetime
    created_at: datetime
