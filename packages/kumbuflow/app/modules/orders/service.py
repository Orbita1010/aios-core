"""Order service."""

from fastapi import HTTPException
from mysql.connector import Error as MySQLError
from typing import Optional

from app.db.mysql import mysql_connection
from app.core.pagination import PaginatedResponse
from app.modules.orders.repository import OrderRepository
from app.modules.orders.schemas import OrderCreate, OrderUpdate, OrderResponse, OrderStatus
from app.modules.orders.order_item_service import OrderItemService
from app.modules.inventory.service import InventoryService
from app.modules.inventory.schemas import StockMovementCreate, MovementType


class OrderService:
    def __init__(
        self,
        repository: OrderRepository | None = None,
        order_item_service: OrderItemService | None = None,
        inventory_service: InventoryService | None = None,
    ) -> None:
        self.repository = repository or OrderRepository()
        self.order_item_service = order_item_service or OrderItemService()
        self.inventory_service = inventory_service or InventoryService()

    def create_order(self, payload: OrderCreate) -> OrderResponse:
        """Create a new order and its items."""
        try:
            with mysql_connection() as connection:
                connection.start_transaction()
                with connection.cursor(dictionary=True) as cursor:
                    order_data = payload.model_dump(exclude={"items"})
                    order_id = self.repository.create(cursor, order_data)

                    if not order_id:
                        raise HTTPException(status_code=500, detail="Failed to create order.")

                    for item_payload in payload.items:
                        item_data = item_payload.model_dump()
                        item_data["order_id"] = order_id
                        self.order_item_service.create_order_item(item_data)

                    connection.commit()

            return self.get_order(order_id)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def get_order(self, order_id: int) -> OrderResponse:
        """Get a specific order with its items."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    row = self.repository.get_by_id(cursor, order_id, self.repository.COLUMNS)
                    if not row:
                        raise HTTPException(status_code=404, detail="Order not found.")

                    items = self.order_item_service.list_order_items_by_order(order_id)
                    row["items"] = items

            return OrderResponse(**row)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def list_orders(
        self,
        limit: int = 10,
        offset: int = 0,
        customer_id: Optional[int] = None,
        status: Optional[str] = None,
    ) -> PaginatedResponse[OrderResponse]:
        """List orders with pagination and optional filters."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    where_conditions: list[str] = []
                    params: list = []

                    if customer_id is not None:
                        where_conditions.append("customer_id = %s")
                        params.append(customer_id)

                    if status is not None:
                        where_conditions.append("status = %s")
                        params.append(status)

                    where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"

                    count_query = f"SELECT COUNT(*) as total FROM {self.repository.table_name} WHERE {where_clause}"
                    cursor.execute(count_query, params)
                    total = cursor.fetchone()["total"]

                    list_query = (
                        f"SELECT {self.repository.COLUMNS} FROM {self.repository.table_name} "
                        f"WHERE {where_clause} ORDER BY created_at DESC LIMIT %s OFFSET %s"
                    )
                    cursor.execute(list_query, params + [limit, offset])
                    order_rows = cursor.fetchall()

                    orders = []
                    for order_row in order_rows:
                        items = self.order_item_service.list_order_items_by_order(order_row["id"])
                        order_row["items"] = items
                        orders.append(OrderResponse(**order_row))

                    return PaginatedResponse(
                        items=orders, total=total, limit=limit, offset=offset
                    )
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def update_order_status(self, order_id: int, payload: OrderUpdate) -> OrderResponse:
        """Update order status with optional stock movement trigger."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    current_order = self.repository.get_by_id(
                        cursor, order_id, self.repository.COLUMNS
                    )
                    if not current_order:
                        raise HTTPException(status_code=404, detail="Order not found.")

                    old_status = current_order.get("status")
                    update_fields = payload.model_dump(exclude_none=True)

                    if "status" in update_fields:
                        new_status = update_fields["status"].value
                        update_fields["status"] = new_status
                    else:
                        new_status = old_status

                    if update_fields:
                        self.repository.update(cursor, order_id, update_fields)

                    # Trigger stock OUT movement when order is delivered/paid
                    delivered_or_paid = [OrderStatus.DELIVERED.value, OrderStatus.PAID.value]
                    if (
                        new_status in delivered_or_paid
                        and old_status not in delivered_or_paid
                    ):
                        order_items = self.order_item_service.list_order_items_by_order(order_id)
                        for item in order_items:
                            stock_payload = StockMovementCreate(
                                product_id=item.product_id,
                                movement_type=MovementType.OUT,
                                quantity=item.quantity,
                                reference_type="Order",
                                reference_id=str(order_id),
                                notes=f"Order {order_id} {new_status} - Item {item.id}",
                            )
                            self.inventory_service.register_movement(stock_payload)

            return self.get_order(order_id)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def delete_order(self, order_id: int) -> None:
        """Cancel an order (soft delete)."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    success = self.repository.update(
                        cursor, order_id, {"status": "CANCELLED"}
                    )
                    if not success:
                        raise HTTPException(status_code=404, detail="Order not found.")
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

