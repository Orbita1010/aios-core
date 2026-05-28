"""Order repository."""

from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository

class OrderRepository(BaseRepository):
    """Repository for orders CRUD operations."""

    table_name = "orders"
    COLUMNS = "id, customer_id, total_amount, status, notes, created_at, updated_at"

    def create(self, cursor: MySQLCursorDict, data: dict) -> int:
        """Create a new order."""
        query = f"""
            INSERT INTO {self.table_name} (customer_id, total_amount, status, notes)
            VALUES (%s, %s, %s, %s)
        """
        cursor.execute(query, (data["customer_id"], data["total_amount"], data["status"], data.get("notes")))
        return cursor.lastrowid

    def update_status(self, cursor: MySQLCursorDict, order_id: int, status: str, notes: str | None = None) -> bool:
        """Update order status."""
        query = f"UPDATE {self.table_name} SET status = %s, notes = %s, updated_at = NOW() WHERE id = %s"
        cursor.execute(query, (status, notes, order_id))
        return cursor.rowcount > 0

    def get_by_id(self, cursor: MySQLCursorDict, order_id: int) -> dict | None:
        """Get order by ID."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE id = %s"
        cursor.execute(query, (order_id,))
        return cursor.fetchone()
