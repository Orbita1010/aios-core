"""Inventory repository."""

from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository

class StockMovementsRepository(BaseRepository):
    """Repository for stock movements CRUD operations."""

    table_name = "stock_movements"
    COLUMNS = "id, product_id, movement_type, quantity, reference_type, reference_id, notes, moved_at, created_at"

    def list_movements_by_product(self, cursor: MySQLCursorDict, product_id: int) -> list[dict]:
        """List all movements for a specific product."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE product_id = %s ORDER BY moved_at DESC"
        cursor.execute(query, (product_id,))
        return cursor.fetchall()
    
    def get_current_stock(self, cursor: MySQLCursorDict, product_id: int) -> float:
        """Calculate current stock level for a product."""
        query = """
            SELECT SUM(CASE WHEN movement_type = 'IN' THEN quantity 
                            WHEN movement_type = 'OUT' THEN -quantity 
                            ELSE 0 END) as stock_level
            FROM stock_movements
            WHERE product_id = %s
        """
        cursor.execute(query, (product_id,))
        result = cursor.fetchone()
        return float(result["stock_level"] or 0.0)

    def add_movement(self, cursor: MySQLCursorDict, data: dict) -> int:
        """Record a stock movement."""
        query = """
            INSERT INTO stock_movements (product_id, movement_type, quantity, reference_type, reference_id, notes)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        cursor.execute(query, (
            data["product_id"], 
            data["movement_type"], 
            data["quantity"], 
            data.get("reference_type"), 
            data.get("reference_id"), 
            data.get("notes")
        ))
        return cursor.lastrowid
