"""Customers repository."""

from mysql.connector.cursor import MySQLCursorDict

from app.db.base_repository import BaseRepository


class CustomersRepository(BaseRepository):
    """Repository for customers CRUD operations."""

    table_name = "customers"

    # Column selection for different queries
    COLUMNS = "id, customer_code, name, nif, phone, email, address, is_active"

    def get_customer_by_id(self, cursor: MySQLCursorDict, customer_id: int) -> dict | None:
        """Get customer by ID using base method."""
        return self.get_by_id(cursor, customer_id, self.COLUMNS)

    def list_customers(
        self,
        cursor: MySQLCursorDict,
        limit: int = 100,
        offset: int = 0,
    ) -> tuple[list[dict], int]:
        """List all customers with pagination."""
        return self.list_all(
            cursor,
            columns=self.COLUMNS,
            limit=limit,
            offset=offset,
            order_by="id DESC",
        )

    def create_customer(
        self,
        cursor: MySQLCursorDict,
        customer_code: str,
        name: str,
        nif: str,
        phone: str | None,
        email: str | None,
        address: str | None,
    ) -> int:
        """Create a new customer."""
        fields = {
            "customer_code": customer_code,
            "name": name,
            "nif": nif,
            "phone": phone,
            "email": email,
            "address": address,
            "is_active": 1,
        }
        return self.create(cursor, fields)

    def update_customer(
        self,
        cursor: MySQLCursorDict,
        customer_id: int,
        fields: dict,
    ) -> bool:
        """Update customer using base method."""
        return self.update(cursor, customer_id, fields)

    def get_by_customer_code(self, cursor: MySQLCursorDict, code: str) -> dict | None:
        """Get customer by customer_code."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE customer_code = %s LIMIT 1"
        cursor.execute(query, (code,))
        return cursor.fetchone()

    def get_by_nif(self, cursor: MySQLCursorDict, nif: str) -> dict | None:
        """Get customer by NIF."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE nif = %s LIMIT 1"
        cursor.execute(query, (nif,))
        return cursor.fetchone()
