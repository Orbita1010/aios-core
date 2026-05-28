"""Inventory service layer."""

from fastapi import HTTPException
from mysql.connector import Error as MySQLError
from app.db.mysql import mysql_connection
from app.modules.inventory.repository import StockMovementsRepository
from app.modules.inventory.schemas import StockMovementCreate, StockMovementResponse

class InventoryService:
    def __init__(self, repository: StockMovementsRepository | None = None) -> None:
        self.repository = repository or StockMovementsRepository()

    def register_movement(self, payload: StockMovementCreate) -> StockMovementResponse:
        """Register a new stock movement with integrity check."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # If it's an OUT movement, check stock
                    if payload.movement_type == "OUT":
                        current_stock = self.repository.get_current_stock(cursor, payload.product_id)
                        if current_stock < payload.quantity:
                            raise HTTPException(
                                status_code=400,
                                detail=f"Insufficient stock for product {payload.product_id}. Available: {current_stock}"
                            )

                    movement_id = self.repository.create(cursor, payload.model_dump())
                    row = self.repository.get_by_id(cursor, movement_id, self.repository.COLUMNS)
            
            if not row:
                raise HTTPException(status_code=500, detail="Failed to register movement.")
            
            return StockMovementResponse(**row)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def get_stock_level(self, product_id: int) -> float:
        """Get current stock level for a product."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                return self.repository.get_current_stock(cursor, product_id)

    def list_movements(self, product_id: int) -> list[StockMovementResponse]:
        """List movements for a product."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                rows = self.repository.list_movements_by_product(cursor, product_id)
        return [StockMovementResponse(**row) for row in rows]
