"""Order routes."""

from fastapi import APIRouter, Path, Body, Query
from app.modules.orders.service import OrderService
from app.modules.orders.schemas import OrderCreate, OrderUpdate, OrderResponse
from app.core.pagination import PaginatedResponse

router = APIRouter(prefix="/api/v1/orders", tags=["orders"])
service = OrderService()


@router.post("", response_model=OrderResponse, status_code=201)
def create_order(payload: OrderCreate = Body(...)) -> OrderResponse:
    """Create a new order."""
    return service.create_order(payload)


@router.get("", response_model=PaginatedResponse)
def list_orders(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    customer_id: int = Query(None),
    status: str = Query(None),
) -> PaginatedResponse:
    """List orders with pagination and optional filters."""
    return service.list_orders(limit, offset, customer_id, status)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int = Path(..., gt=0)) -> OrderResponse:
    """Get a specific order."""
    return service.get_order(order_id)


@router.patch("/{order_id}", response_model=OrderResponse)
def update_order_status(
    order_id: int = Path(..., gt=0),
    payload: OrderUpdate = Body(...)
) -> OrderResponse:
    """Update order status."""
    return service.update_order_status(order_id, payload)


@router.delete("/{order_id}", status_code=204)
def delete_order(order_id: int = Path(..., gt=0)) -> None:
    """Cancel (delete) an order."""
    return service.delete_order(order_id)
