"""Billing repository."""

from typing import Any
from mysql.connector.cursor import MySQLCursorDict
from app.db.base_repository import BaseRepository

class SequencesRepository(BaseRepository):
    """Repository for billing sequences CRUD operations."""

    table_name = "billing_sequences"
    COLUMNS = "id, document_type, fiscal_year, prefix, current_value, created_at, updated_at"

    def get_sequence_by_type_and_year(
        self, cursor: MySQLCursorDict, document_type: str, fiscal_year: int, lock: bool = False
    ) -> dict | None:
        """Get sequence by document type and fiscal year, optionally with FOR UPDATE lock."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE document_type = %s AND fiscal_year = %s"
        if lock:
            query += " FOR UPDATE"
        cursor.execute(query, (document_type, fiscal_year))
        return cursor.fetchone()

    def increment_value(self, cursor: MySQLCursorDict, sequence_id: int) -> bool:
        """Increment current_value by 1."""
        query = f"UPDATE {self.table_name} SET current_value = current_value + 1 WHERE id = %s"
        cursor.execute(query, (sequence_id,))
        return cursor.rowcount > 0

class DocumentsRepository(BaseRepository):
    """Repository for billing documents CRUD operations."""

    table_name = "billing_documents"
    COLUMNS = (
        "id, document_type, sequence_year, sequence_number, document_number, customer_id, "
        "issued_at, due_at, currency_code, subtotal, tax_amount, total_amount, status, "
        "notes, created_at, updated_at"
    )

    def get_document_by_id(self, cursor: MySQLCursorDict, document_id: int) -> dict | None:
        """Get document by ID."""
        return self.get_by_id(cursor, document_id, self.COLUMNS)

    def get_document_by_number(self, cursor: MySQLCursorDict, document_number: str) -> dict | None:
        """Get document by document_number."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE document_number = %s LIMIT 1"
        cursor.execute(query, (document_number,))
        return cursor.fetchone()

class DocumentItemsRepository(BaseRepository):
    """Repository for billing document items CRUD operations."""

    table_name = "billing_document_items"
    COLUMNS = (
        "id, document_id, product_id, item_description, quantity, unit_price, "
        "tax_percent, line_subtotal, line_tax, line_total, created_at"
    )

    def list_items_by_document_id(self, cursor: MySQLCursorDict, document_id: int) -> list[dict]:
        """List all items for a specific document."""
        query = f"SELECT {self.COLUMNS} FROM {self.table_name} WHERE document_id = %s"
        cursor.execute(query, (document_id,))
        return cursor.fetchall()
