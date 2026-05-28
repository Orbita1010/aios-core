"""Product service."""

from fastapi import HTTPException
from app.db.mysql import mysql_connection
from app.modules.inventory.product_repository import ProductRepository
from app.modules.inventory.product_schemas import ProductCreate, ProductUpdate, ProductResponse

class ProductService:
    def __init__(self, repository: ProductRepository | None = None) -> None:
        self.repository = repository or ProductRepository()

    def create_product(self, payload: ProductCreate) -> ProductResponse:
        """Create a new product."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                product_id = self.repository.create(cursor, payload.model_dump())
                row = self.repository.get_by_id(cursor, product_id)
        if not row:
            raise HTTPException(status_code=500, detail="Failed to create product.")
        return ProductResponse(**row)

    def list_products(self) -> list[ProductResponse]:
        """List all products."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                rows = self.repository.list_all(cursor)
        return [ProductResponse(**row) for row in rows]

    def get_product(self, product_id: int) -> ProductResponse:
        """Get product by ID."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                row = self.repository.get_by_id(cursor, product_id)
        if not row:
            raise HTTPException(status_code=404, detail="Product not found.")
        return ProductResponse(**row)

    def update_product(self, product_id: int, payload: ProductUpdate) -> ProductResponse:
        """Update product."""
        update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                if not self.repository.update(cursor, product_id, update_data):
                    raise HTTPException(status_code=404, detail="Product not found.")
                row = self.repository.get_by_id(cursor, product_id)
        return ProductResponse(**row)

    def calculate_margin(self, product_id: int, cost_price: float) -> float:
        """Calculate gross margin for a product."""
        product = self.get_product(product_id)
        return float(product.price - cost_price)

    def delete_product(self, product_id: int) -> bool:
        """Delete product."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                if not self.repository.delete(cursor, product_id):
                    raise HTTPException(status_code=404, detail="Product not found.")
        return True
