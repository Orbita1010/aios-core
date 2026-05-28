"""Billing routes."""

from fastapi import APIRouter, Path, Body, Query
from fastapi.responses import FileResponse
import tempfile
import os

from app.modules.billing.schemas import (
    SequenceCreate, SequenceUpdate, SequenceResponse,
    DocumentCreate, DocumentUpdate, DocumentResponse
)
from app.modules.billing.service import BillingService
from app.core.pagination import PaginatedResponse

router = APIRouter(prefix="/api/v1/billing", tags=["billing"])
service = BillingService()

# --- Sequences ---

@router.post("/sequences", response_model=SequenceResponse, status_code=201)
def create_sequence(payload: SequenceCreate) -> SequenceResponse:
    """Create a new billing sequence."""
    return service.create_sequence(payload)

@router.get("/sequences/{sequence_id}", response_model=SequenceResponse)
def get_sequence(sequence_id: int = Path(..., gt=0)) -> SequenceResponse:
    """Get a sequence by ID."""
    return service.get_sequence(sequence_id)

@router.put("/sequences/{sequence_id}", response_model=SequenceResponse)
def update_sequence(
    sequence_id: int = Path(..., gt=0),
    payload: SequenceUpdate = Body(...)
) -> SequenceResponse:
    """Update a sequence."""
    return service.update_sequence(sequence_id, payload)

# --- Documents ---

@router.post("/documents", response_model=DocumentResponse, status_code=201)
def create_document(payload: DocumentCreate) -> DocumentResponse:
    """Create a new billing document."""
    return service.create_document(payload)

@router.get("/documents", response_model=PaginatedResponse)
def list_documents(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    customer_id: int = Query(None),
    status: str = Query(None),
) -> PaginatedResponse:
    """List billing documents with pagination and optional filters."""
    return service.list_documents(limit, offset, customer_id, status)

@router.get("/documents/{document_id}", response_model=DocumentResponse)
def get_document(document_id: int = Path(..., gt=0)) -> DocumentResponse:
    """Get a document by ID."""
    return service.get_document(document_id)

@router.put("/documents/{document_id}", response_model=DocumentResponse)
def update_document(
    document_id: int = Path(..., gt=0),
    payload: DocumentUpdate = Body(...)
) -> DocumentResponse:
    """Update a document."""
    return service.update_document(document_id, payload)

@router.delete("/documents/{document_id}", status_code=204)
def delete_document(document_id: int = Path(..., gt=0)) -> None:
    """Delete (cancel) a document."""
    return service.delete_document(document_id)

@router.get("/documents/{document_id}/invoice.pdf")
def get_invoice_pdf(document_id: int = Path(..., gt=0)):
    """Generate and download invoice PDF for a document."""
    # Create temporary file
    temp_dir = tempfile.gettempdir()
    output_path = os.path.join(temp_dir, f"invoice_{document_id}.pdf")
    
    # Generate PDF
    service.generate_invoice_pdf(document_id, output_path)
    
    # Return file
    return FileResponse(
        output_path,
        media_type="application/pdf",
        filename=f"invoice_{document_id}.pdf",
        headers={"Content-Disposition": f"attachment; filename=invoice_{document_id}.pdf"}
    )
