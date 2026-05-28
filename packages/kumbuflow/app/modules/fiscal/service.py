"""Fiscal compliance service for Angola (AGT)."""

from fastapi import HTTPException
from mysql.connector import Error as MySQLError

from app.db.mysql import mysql_connection
from app.modules.fiscal.repository import FiscalSeriesRepository
from app.modules.fiscal.schemas import SeriesFiscalCreate, SeriesFiscalResponse


# Angola NIF check-digit weights (simplified AGT algorithm)
_NIF_WEIGHTS = [9, 8, 7, 6, 5, 4, 3, 2]


def validate_nif(nif: str) -> bool:
    """
    Validates an Angolan NIF (Número de Identificação Fiscal).
    Rules:
      - Must be exactly 9 digits.
      - First digit indicates entity type (5 = company, 1-4 = individual, etc.).
      - Last digit is a check digit (mod-11 algorithm).
    """
    if not nif or len(nif) != 9 or not nif.isdigit():
        return False

    # First digit must be valid entity type
    first = int(nif[0])
    if first not in (1, 2, 3, 4, 5, 6, 7, 8, 9):
        return False

    # Mod-11 check digit
    total = sum(int(nif[i]) * _NIF_WEIGHTS[i] for i in range(8))
    remainder = total % 11
    expected = 0 if remainder < 2 else 11 - remainder

    return int(nif[8]) == expected


def validate_iva(amount: float, tax_percent: float) -> float:
    """
    Calculates and validates IVA (VAT) based on Angolan tax rates.
    Standard IVA rate in Angola: 14%
    Reduced rates: 5%, 7% (certain goods)
    Exempt: 0%
    """
    valid_rates = {0.0, 2.0, 5.0, 7.0, 14.0}
    if tax_percent not in valid_rates:
        raise ValueError(
            f"Invalid IVA rate {tax_percent}%. "
            f"Valid rates: {', '.join(str(r) + '%' for r in sorted(valid_rates))}"
        )
    return round(amount * (tax_percent / 100), 2)


class FiscalService:
    """Manage fiscal series and compliance."""

    def __init__(self, repo: FiscalSeriesRepository | None = None) -> None:
        self.repo = repo or FiscalSeriesRepository()

    def create_series(self, payload: SeriesFiscalCreate) -> SeriesFiscalResponse:
        """Create a new fiscal series."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Check for duplicates
                    existing = self.repo.get_by_name_and_type(
                        cursor, payload.series_name, payload.document_type
                    )
                    if existing:
                        raise HTTPException(
                            status_code=409,
                            detail=f"Fiscal series '{payload.series_name}' for type "
                            f"'{payload.document_type}' already exists.",
                        )

                    series_id = self.repo.create(cursor, payload.model_dump())
                    row = self.repo.get_by_id(cursor, series_id, self.repo.COLUMNS)

            if not row:
                raise HTTPException(status_code=500, detail="Failed to create fiscal series.")
            return SeriesFiscalResponse(**row)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def get_series(self, series_id: int) -> SeriesFiscalResponse:
        """Get a fiscal series by ID."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                row = self.repo.get_by_id(cursor, series_id, self.repo.COLUMNS)

        if not row:
            raise HTTPException(status_code=404, detail="Fiscal series not found.")
        return SeriesFiscalResponse(**row)

    def list_series(self) -> list[SeriesFiscalResponse]:
        """List all fiscal series."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                cursor.execute(
                    f"SELECT {self.repo.COLUMNS} FROM {self.repo.table_name} ORDER BY created_at DESC"
                )
                rows = cursor.fetchall()
        return [SeriesFiscalResponse(**row) for row in rows]

    def validate_document_nif(self, nif: str) -> dict:
        """Validate a NIF and return structured result."""
        is_valid = validate_nif(nif)
        entity_type = "unknown"
        if is_valid:
            first = int(nif[0])
            entity_types = {
                1: "individual",
                2: "individual",
                3: "individual",
                4: "individual",
                5: "company",
                6: "public_entity",
                7: "international_entity",
                8: "sole_proprietor",
                9: "provisional",
            }
            entity_type = entity_types.get(first, "unknown")

        return {
            "nif": nif,
            "is_valid": is_valid,
            "entity_type": entity_type if is_valid else None,
        }
