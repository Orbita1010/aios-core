"""Custom Pydantic validators for business rules."""

from decimal import Decimal

from pydantic import field_validator


class CustomerValidators:
    """Validators for customer schemas."""

    @field_validator("customer_code")
    @classmethod
    def customer_code_uppercase(cls, v: str) -> str:
        """Ensure customer code is uppercase."""
        return v.upper().strip() if v else v

    @field_validator("nif")
    @classmethod
    def nif_uppercase(cls, v: str) -> str:
        """Ensure NIF is uppercase."""
        return v.upper().strip() if v else v

    @field_validator("name")
    @classmethod
    def name_titlecase(cls, v: str) -> str:
        """Ensure name is properly stripped."""
        return v.strip() if v else v

    @field_validator("phone")
    @classmethod
    def phone_digits_only(cls, v: str | None) -> str | None:
        """Ensure phone contains only digits and common separators."""
        if not v:
            return v
        v = v.strip()
        # Remove common separators
        cleaned = v.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
        if not cleaned.isdigit():
            raise ValueError("Phone must contain only digits and separators")
        return v


class ProductValidators:
    """Validators for product schemas."""

    @field_validator("sku")
    @classmethod
    def sku_uppercase(cls, v: str) -> str:
        """Ensure SKU is uppercase."""
        return v.upper().strip() if v else v

    @field_validator("unit_price")
    @classmethod
    def unit_price_positive(cls, v: Decimal) -> Decimal:
        """Ensure unit price is positive."""
        if v < 0:
            raise ValueError("Unit price must be >= 0")
        return v

    @field_validator("unit_of_measure")
    @classmethod
    def unit_of_measure_uppercase(cls, v: str) -> str:
        """Ensure unit of measure is uppercase."""
        return v.upper().strip() if v else v
