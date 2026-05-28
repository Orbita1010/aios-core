"""Common pagination response models."""

from pydantic import BaseModel, computed_field


class PaginatedResponse[T](BaseModel):
    """Generic paginated response."""

    items: list[T]
    total: int
    limit: int
    offset: int

    @computed_field
    @property
    def page(self) -> int:
        """Calculate page number (1-indexed)."""
        return (self.offset // self.limit) + 1

    @computed_field
    @property
    def total_pages(self) -> int:
        """Calculate total number of pages."""
        if self.total == 0:
            return 0
        return (self.total + self.limit - 1) // self.limit

    @computed_field
    @property
    def has_next(self) -> bool:
        """Check if there's a next page."""
        return (self.offset + self.limit) < self.total

    @computed_field
    @property
    def has_previous(self) -> bool:
        """Check if there's a previous page."""
        return self.offset > 0
