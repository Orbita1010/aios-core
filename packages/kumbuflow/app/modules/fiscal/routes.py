"""Fiscal compliance routes."""

from fastapi import APIRouter, Path, Body, Query

from app.modules.fiscal.schemas import SeriesFiscalCreate, SeriesFiscalResponse
from app.modules.fiscal.service import FiscalService, validate_nif

router = APIRouter(prefix="/api/v1/fiscal", tags=["fiscal"])
service = FiscalService()


@router.post("/series", response_model=SeriesFiscalResponse, status_code=201)
def create_series(payload: SeriesFiscalCreate = Body(...)) -> SeriesFiscalResponse:
    """Create a new fiscal series."""
    return service.create_series(payload)


@router.get("/series", response_model=list[SeriesFiscalResponse])
def list_series() -> list[SeriesFiscalResponse]:
    """List all fiscal series."""
    return service.list_series()


@router.get("/series/{series_id}", response_model=SeriesFiscalResponse)
def get_series(series_id: int = Path(..., gt=0)) -> SeriesFiscalResponse:
    """Get a fiscal series by ID."""
    return service.get_series(series_id)


@router.get("/validate-nif")
def validate_nif_endpoint(nif: str = Query(..., min_length=9, max_length=9)):
    """Validate an Angolan NIF (Número de Identificação Fiscal)."""
    return service.validate_document_nif(nif)


@router.get("/ping")
def ping():
    """Module health check."""
    return {"module": "fiscal", "status": "ok"}
