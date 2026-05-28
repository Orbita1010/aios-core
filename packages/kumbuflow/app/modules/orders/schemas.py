from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
from app.modules.orders.order_item_schemas import OrderItemCreate, OrderItemResponse

from datetime import datetime
from enum import Enum


class OrderStatus(str, Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    SHIPPED = "SHIPPED"
    DELIVERED = "DELIVERED"
    PAID = "PAID"
    CANCELLED = "CANCELLED"


class OrderBase(BaseModel):
    customer_id: int
    total_amount: float = Field(..., ge=0)
    status: OrderStatus = OrderStatus.PENDING


class OrderCreate(OrderBase):
    items: List[OrderItemCreate]


class OrderUpdate(BaseModel):
    status: Optional[OrderStatus] = None
    notes: Optional[str] = Field(None, max_length=255)


class OrderResponse(OrderBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []
