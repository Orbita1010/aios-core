"""Customers routes."""

from fastapi import APIRouter, Query, Path

from app.core.pagination import PaginatedResponse
from app.modules.customers.schemas import CreateCustomerRequest, CustomerResponse, UpdateCustomerRequest
from app.modules.customers.service import CustomersService

router = APIRouter(prefix="/api/v1/customers", tags=["customers"])
service = CustomersService()


@router.get("/ping")
def customers_ping() -> dict[str, str]:
    """Health check for customers module."""
    return {"module": "customers", "status": "ok"}


@router.post("", response_model=CustomerResponse, status_code=201)
def create_customer(payload: CreateCustomerRequest) -> CustomerResponse:
    """Create a new customer."""
    return service.create_customer(payload)


@router.get("", response_model=PaginatedResponse[CustomerResponse])
def list_customers(
    limit: int = Query(default=100, ge=1, le=500, description="Items per page"),
    offset: int = Query(default=0, ge=0, description="Pagination offset"),
) -> PaginatedResponse[CustomerResponse]:
    """List customers with pagination."""
    return service.list_customers(limit=limit, offset=offset)


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(customer_id: int = Path(..., gt=0, description="Customer ID")) -> CustomerResponse:
    """Get a specific customer by ID."""
    return service.get_customer(customer_id)


@router.patch("/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: int = Path(..., gt=0, description="Customer ID"),
    payload: UpdateCustomerRequest = ...,
) -> CustomerResponse:
    """Update a customer."""
    return service.update_customer(customer_id, payload)
