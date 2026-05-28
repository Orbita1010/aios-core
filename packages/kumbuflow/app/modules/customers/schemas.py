"""Customers schemas."""

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.validators import CustomerValidators


class CreateCustomerRequest(BaseModel, CustomerValidators):
    """Create a new customer."""

    customer_code: str = Field(
        min_length=2,
        max_length=30,
        description="Unique customer code (e.g., C-001)",
    )
    name: str = Field(
        min_length=2,
        max_length=150,
        description="Customer full name",
    )
    nif: str = Field(
        pattern=r"(^[0-9]{9}$)|(^[A-Za-z0-9]{6,20}$)",
        description="Tax ID number (9 digits or alphanumeric 6-20 chars)",
    )
    phone: str | None = Field(
        default=None,
        max_length=30,
        description="Contact phone number",
    )
    email: EmailStr | None = Field(
        default=None,
        description="Contact email address",
    )
    address: str | None = Field(
        default=None,
        description="Physical address",
    )

    @field_validator("customer_code", mode="before")
    @classmethod
    def customer_code_uppercase(cls, v: str) -> str:
        return v.upper().strip() if v else v

    @field_validator("nif", mode="before")
    @classmethod
    def nif_uppercase(cls, v: str) -> str:
        return v.upper().strip() if v else v

    @field_validator("name", mode="before")
    @classmethod
    def name_titlecase(cls, v: str) -> str:
        return v.strip() if v else v

    @field_validator("phone", mode="before")
    @classmethod
    def phone_digits_only(cls, v: str | None) -> str | None:
        if not v:
            return v
        v = v.strip()
        # Remove common separators
        cleaned = v.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
        if not cleaned.isdigit():
            raise ValueError("Phone must contain only digits and separators")
        return v


class UpdateCustomerRequest(BaseModel):
    """Update an existing customer."""

    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    nif: str | None = Field(
        default=None,
        pattern=r"(^[0-9]{9}$)|(^[A-Za-z0-9]{6,20}$)",
    )
    phone: str | None = Field(default=None, max_length=30)
    email: EmailStr | None = None
    address: str | None = None
    is_active: bool | None = Field(
        default=None,
        description="Customer status (active/inactive)",
    )

    @field_validator("nif", mode="before")
    @classmethod
    def nif_uppercase(cls, v: str | None) -> str | None:
        return v.upper().strip() if v else v

    @field_validator("name", mode="before")
    @classmethod
    def name_titlecase(cls, v: str | None) -> str | None:
        return v.strip() if v else v

    @field_validator("phone", mode="before")
    @classmethod
    def phone_digits_only(cls, v: str | None) -> str | None:
        if not v:
            return v
        v = v.strip()
        # Remove common separators
        cleaned = v.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
        if not cleaned.isdigit():
            raise ValueError("Phone must contain only digits and separators")
        return v


class CustomerResponse(BaseModel):
    """Customer API response."""

    id: int
    customer_code: str
    name: str
    nif: str
    phone: str | None = None
    email: str | None = None
    address: str | None = None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class CustomersListResponse(BaseModel):
    """Paginated list of customers (deprecated, use PaginatedResponse)."""

    items: list[CustomerResponse]
