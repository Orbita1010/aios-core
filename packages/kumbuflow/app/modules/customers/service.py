"""Customers service layer."""

from fastapi import HTTPException
from mysql.connector import Error as MySQLError

from app.core.pagination import PaginatedResponse
from app.db.mysql import mysql_connection
from app.modules.customers.repository import CustomersRepository
from app.modules.customers.schemas import CreateCustomerRequest, CustomerResponse, UpdateCustomerRequest


class CustomersService:
    def __init__(self, repository: CustomersRepository | None = None) -> None:
        self.repository = repository or CustomersRepository()

    def create_customer(self, payload: CreateCustomerRequest) -> CustomerResponse:
        """Create a new customer."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Check if customer_code already exists
                    existing = self.repository.get_by_customer_code(cursor, payload.customer_code)
                    if existing:
                        raise HTTPException(
                            status_code=409,
                            detail=f"Customer code '{payload.customer_code}' already exists.",
                        )

                    customer_id = self.repository.create_customer(
                        cursor=cursor,
                        customer_code=payload.customer_code,
                        name=payload.name,
                        nif=payload.nif,
                        phone=payload.phone,
                        email=str(payload.email) if payload.email else None,
                        address=payload.address,
                    )
                    row = self.repository.get_customer_by_id(cursor, customer_id)

            if not row:
                raise HTTPException(status_code=500, detail="Falha ao carregar cliente criado.")

            return CustomerResponse(**row)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Erro de base de dados: {exc.msg}") from exc

    def get_customer(self, customer_id: int) -> CustomerResponse:
        """Get a customer by ID."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                row = self.repository.get_customer_by_id(cursor, customer_id)

        if not row:
            raise HTTPException(status_code=404, detail="Cliente nao encontrado.")
        return CustomerResponse(**row)

    def list_customers(
        self,
        limit: int = 100,
        offset: int = 0,
    ) -> PaginatedResponse[CustomerResponse]:
        """List all customers with pagination."""
        safe_limit = min(max(limit, 1), 500)
        safe_offset = max(offset, 0)

        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                rows, total = self.repository.list_customers(cursor, safe_limit, safe_offset)

        items = [CustomerResponse(**row) for row in rows]
        return PaginatedResponse(items=items, total=total, limit=safe_limit, offset=safe_offset)

    def update_customer(self, customer_id: int, payload: UpdateCustomerRequest) -> CustomerResponse:
        """Update a customer."""
        update_fields = payload.model_dump(exclude_none=True)

        if not update_fields:
            return self.get_customer(customer_id)

        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    existing = self.repository.get_customer_by_id(cursor, customer_id)
                    if not existing:
                        raise HTTPException(status_code=404, detail="Cliente nao encontrado.")

                    # Check if updating to a customer_code that exists elsewhere
                    if "customer_code" in update_fields and update_fields["customer_code"] != existing["customer_code"]:
                        other = self.repository.get_by_customer_code(cursor, update_fields["customer_code"])
                        if other:
                            raise HTTPException(
                                status_code=409,
                                detail=f"Customer code '{update_fields['customer_code']}' already exists.",
                            )

                    self.repository.update_customer(cursor, customer_id, update_fields)
                    row = self.repository.get_customer_by_id(cursor, customer_id)

            if not row:
                raise HTTPException(status_code=500, detail="Falha ao carregar cliente atualizado.")
            return CustomerResponse(**row)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Erro de base de dados: {exc.msg}") from exc
