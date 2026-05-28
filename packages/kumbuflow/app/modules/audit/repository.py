"""Audit repository."""

from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository

class AuditRepository(BaseRepository):
    table_name = "audit_log"
    COLUMNS = "id, user_id, action, entity_type, entity_id, old_values, new_values, ip_address, created_at"

    def list_logs(self, cursor: MySQLCursorDict, limit: int = 50) -> list[dict]:
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} ORDER BY created_at DESC LIMIT %s"
        cursor.execute(query, (limit,))
        return cursor.fetchall()
