"""Product repository."""

from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository

class ProductRepository(BaseRepository):
    """Repository for products CRUD operations."""

    table_name = "products"
    COLUMNS = "id, name, sku, category, price, stock, min_stock_level, description, created_at, updated_at"

    def create(self, cursor: MySQLCursorDict, data: dict) -> int:
        """Create a new product."""
        query = f"""
            INSERT INTO {self.table_name} (name, sku, category, price, stock, min_stock_level, description)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        cursor.execute(query, (
            data["name"], 
            data["sku"], 
            data["category"], 
            data["price"], 
            data["stock"], 
            data.get("min_stock_level", 0), 
            data.get("description")
        ))
        return cursor.lastrowid

    def update(self, cursor: MySQLCursorDict, product_id: int, data: dict) -> bool:
        """Update product details."""
        updates = ", ".join([f"{k} = %s" for k in data.keys()])
        query = f"UPDATE {self.table_name} SET {updates}, updated_at = NOW() WHERE id = %s"
        cursor.execute(query, list(data.values()) + [product_id])
        return cursor.rowcount > 0

    def delete(self, cursor: MySQLCursorDict, product_id: int) -> bool:
        """Delete a product."""
        query = f"DELETE FROM {self.table_name} WHERE id = %s"
        cursor.execute(query, (product_id,))
        return cursor.rowcount > 0

    def list_all(self, cursor: MySQLCursorDict) -> list[dict]:
        """List all products."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name}"
        cursor.execute(query)
        return cursor.fetchall()

    def get_by_id(self, cursor: MySQLCursorDict, product_id: int) -> dict | None:
        """Get product by ID."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE id = %s"
        cursor.execute(query, (product_id,))
        return cursor.fetchone()
