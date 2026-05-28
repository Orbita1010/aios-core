"""Inventory routes."""

from fastapi import APIRouter, Path, Depends
from app.modules.inventory.schemas import StockMovementCreate, StockMovementResponse
from app.modules.inventory.service import InventoryService
from app.modules.auth.dependencies import RoleChecker
from app.modules.auth.schemas import Role

router = APIRouter(prefix="/api/v1/inventory", tags=["inventory"])
service = InventoryService()
admin_only = RoleChecker([Role.ADMIN])

@router.post("/movements", response_model=StockMovementResponse, status_code=201, dependencies=[Depends(admin_only)])
def register_movement(payload: StockMovementCreate) -> StockMovementResponse:
    """Register a new stock movement."""
    return service.register_movement(payload)

from app.core.cache import cache

@router.get("/stock/{product_id}")
@cache(ttl=60)
def get_stock_level(product_id: int = Path(..., gt=0)) -> float:
    """Get current stock level."""
    return service.get_stock_level(product_id)

@router.get("/products/{product_id}/movements", response_model=list[StockMovementResponse])
def list_movements(product_id: int = Path(..., gt=0)) -> list[StockMovementResponse]:
    """List product movements."""
    return service.list_movements(product_id)
