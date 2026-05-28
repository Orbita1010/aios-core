"""Base repository for common CRUD operations."""

from typing import Any, Generic, TypeVar

from mysql.connector.cursor import MySQLCursorDict

T = TypeVar("T")


class BaseRepository(Generic[T]):
    """Generic repository with common CRUD operations."""

    table_name: str

    def __init__(self) -> None:
        if not self.table_name:
            raise ValueError(f"{self.__class__.__name__} must define table_name")

    def _build_where_clause(self, filters: dict[str, Any]) -> tuple[str, list[Any]]:
        """Build WHERE clause from filters dict."""
        if not filters:
            return "", []

        conditions = []
        values = []
        for key, value in filters.items():
            conditions.append(f"{key} = %s")
            values.append(value)

        where_clause = " AND ".join(conditions)
        return where_clause, values

    def _build_set_clause(self, fields: dict[str, Any]) -> tuple[str, list[Any]]:
        """Build SET clause from fields dict."""
        if not fields:
            return "", []

        set_items = []
        values = []
        for key, value in fields.items():
            set_items.append(f"{key} = %s")
            values.append(value)

        set_clause = ", ".join(set_items)
        return set_clause, values

    def get_by_id(self, cursor: MySQLCursorDict, entity_id: int, columns: str = "*") -> dict | None:
        """Get single entity by ID."""
        query = f"SELECT {columns} FROM {self.table_name} WHERE id = %s LIMIT 1"
        cursor.execute(query, (entity_id,))
        return cursor.fetchone()

    def list_all(
        self,
        cursor: MySQLCursorDict,
        columns: str = "*",
        limit: int = 100,
        offset: int = 0,
        order_by: str = "id DESC",
        where_clause: str = "",
        where_values: list[Any] | None = None,
    ) -> tuple[list[dict], int]:
        """List all entities with pagination."""
        where_values = where_values or []

        # Get total count
        count_query = f"SELECT COUNT(*) as total FROM {self.table_name}"
        if where_clause:
            count_query += f" WHERE {where_clause}"
        cursor.execute(count_query, where_values)
        total = cursor.fetchone()["total"]

        # Get paginated results
        query = f"SELECT {columns} FROM {self.table_name}"
        if where_clause:
            query += f" WHERE {where_clause}"
        query += f" ORDER BY {order_by} LIMIT %s OFFSET %s"

        cursor.execute(query, where_values + [limit, offset])
        rows = cursor.fetchall()

        return rows, total

    def create(
        self,
        cursor: MySQLCursorDict,
        fields: dict[str, Any],
    ) -> int:
        """Create new entity."""
        columns = ", ".join(fields.keys())
        placeholders = ", ".join(["%s"] * len(fields))
        query = f"INSERT INTO {self.table_name} ({columns}) VALUES ({placeholders})"

        cursor.execute(query, list(fields.values()))
        return int(cursor.lastrowid)

    def update(
        self,
        cursor: MySQLCursorDict,
        entity_id: int,
        fields: dict[str, Any],
    ) -> bool:
        """Update entity by ID. Returns True if rows affected."""
        if not fields:
            return False

        set_clause, set_values = self._build_set_clause(fields)
        query = f"UPDATE {self.table_name} SET {set_clause} WHERE id = %s"

        cursor.execute(query, set_values + [entity_id])
        return cursor.rowcount > 0

    def soft_delete(
        self,
        cursor: MySQLCursorDict,
        entity_id: int,
    ) -> bool:
        """Soft delete by setting is_active = 0."""
        query = f"UPDATE {self.table_name} SET is_active = 0 WHERE id = %s"
        cursor.execute(query, (entity_id,))
        return cursor.rowcount > 0

    def hard_delete(
        self,
        cursor: MySQLCursorDict,
        entity_id: int,
    ) -> bool:
        """Hard delete from database."""
        query = f"DELETE FROM {self.table_name} WHERE id = %s"
        cursor.execute(query, (entity_id,))
        return cursor.rowcount > 0

    def count(
        self,
        cursor: MySQLCursorDict,
        where_clause: str = "",
        where_values: list[Any] | None = None,
    ) -> int:
        """Count entities matching conditions."""
        where_values = where_values or []
        query = f"SELECT COUNT(*) as total FROM {self.table_name}"
        if where_clause:
            query += f" WHERE {where_clause}"
        cursor.execute(query, where_values)
        result = cursor.fetchone()
        return result["total"] if result else 0
