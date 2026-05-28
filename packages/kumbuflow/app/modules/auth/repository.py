"""Auth repository."""

from typing import Optional
from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository


class UsersRepository(BaseRepository):
    """Repository for user CRUD operations."""

    table_name = "users"
    COLUMNS = "id, username, email, password_hash, role, is_active, created_at, updated_at"

    def get_user_by_username(self, cursor: MySQLCursorDict, username: str) -> Optional[dict]:
        """Get user by username."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE username = %s LIMIT 1"
        cursor.execute(query, (username,))
        return cursor.fetchone()

    def get_user_by_email(self, cursor: MySQLCursorDict, email: str) -> Optional[dict]:
        """Get user by email."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE email = %s LIMIT 1"
        cursor.execute(query, (email,))
        return cursor.fetchone()

    def user_exists(self, cursor: MySQLCursorDict, username: str, email: str) -> bool:
        """Check if user exists by username or email."""
        query = f"SELECT id FROM {self.table_name} WHERE username = %s OR email = %s LIMIT 1"
        cursor.execute(query, (username, email))
        return cursor.fetchone() is not None
