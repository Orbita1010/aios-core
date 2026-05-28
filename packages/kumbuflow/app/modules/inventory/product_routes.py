"""Product routes."""

from fastapi import APIRouter, Depends
from app.modules.inventory.product_service import ProductService
from app.modules.inventory.product_schemas import ProductCreate, ProductUpdate, ProductResponse
from app.modules.auth.dependencies import get_current_user

router = APIRouter(prefix="/products", tags=["products"])

@router.post("/", response_model=ProductResponse)
def create_product(payload: ProductCreate, service: ProductService = Depends()):
    return service.create_product(payload)

@router.get("/", response_model=list[ProductResponse])
def list_products(service: ProductService = Depends()):
    return service.list_products()

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, service: ProductService = Depends()):
    return service.get_product(product_id)

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, payload: ProductUpdate, service: ProductService = Depends()):
    return service.update_product(product_id, payload)

@router.delete("/{product_id}")
def delete_product(product_id: int, service: ProductService = Depends()):
    return service.delete_product(product_id)
