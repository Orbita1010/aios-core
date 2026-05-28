from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository

class OrderItemRepository(BaseRepository):
    table_name = "order_items"
    COLUMNS = "id, order_id, product_id, quantity, price_at_sale, created_at"

    def create(self, cursor: MySQLCursorDict, data: dict) -> int:
        query = f"""
            INSERT INTO {self.table_name} (order_id, product_id, quantity, price_at_sale)
            VALUES (%s, %s, %s, %s)
        """
        cursor.execute(query, (
            data["order_id"],
            data["product_id"],
            data["quantity"],
            data["price_at_sale"]
        ))
        return cursor.lastrowid

    def get_by_order_id(self, cursor: MySQLCursorDict, order_id: int) -> list[dict]:
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE order_id = %s"
        cursor.execute(query, (order_id,))
        return cursor.fetchall()
