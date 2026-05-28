from fastapi import HTTPException
from app.db.mysql import mysql_connection
from app.modules.orders.order_item_repository import OrderItemRepository
from app.modules.orders.order_item_schemas import OrderItemCreate, OrderItemResponse

class OrderItemService:
    def __init__(self, repository: OrderItemRepository | None = None) -> None:
        self.repository = repository or OrderItemRepository()

    def create_order_item(self, payload: OrderItemCreate) -> OrderItemResponse:
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                order_item_id = self.repository.create(cursor, payload.model_dump())
                row = self.repository.get_by_id(cursor, order_item_id, self.repository.COLUMNS)
        if not row:
            raise HTTPException(status_code=500, detail="Failed to create order item.")
        return OrderItemResponse(**row)

    def list_order_items_by_order(self, order_id: int) -> list[OrderItemResponse]:
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                rows = self.repository.get_by_order_id(cursor, order_id)
        return [OrderItemResponse(**row) for row in rows]
