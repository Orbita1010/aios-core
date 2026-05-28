from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class OrderItemBase(BaseModel):
    order_id: int
    product_id: int
    quantity: float = Field(..., gt=0)
    price_at_sale: float = Field(..., gt=0)

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemResponse(OrderItemBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
