"""Fiscal series repository."""

from app.db.base_repository import BaseRepository


class FiscalSeriesRepository(BaseRepository):
    table_name = "fiscal_series"
    COLUMNS = "id, series_name, document_type, is_certified, certification_date, hash_control, created_at"

    def get_by_name_and_type(self, cursor, series_name: str, document_type: str) -> dict | None:
        """Find a fiscal series by name and document type."""
        query = (
            f"SELECT {self.COLUMNS} FROM {self.table_name} "
            f"WHERE series_name = %s AND document_type = %s LIMIT 1"
        )
        cursor.execute(query, (series_name, document_type))
        return cursor.fetchone()
