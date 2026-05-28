from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
from enum import Enum

class DocumentType(str, Enum):
    PROFORMA = "PROFORMA"
    FS = "FS"

class DocumentStatus(str, Enum):
    DRAFT = "DRAFT"
    ISSUED = "ISSUED"
    CANCELLED = "CANCELLED"

# Pydantic models for SequenciaFaturacao (billing_sequences)
class SequenceBase(BaseModel):
    document_type: DocumentType
    fiscal_year: int = Field(..., ge=2000, le=2100)
    prefix: str = Field(..., max_length=10)
    current_value: int = Field(0, ge=0)

class SequenceCreate(SequenceBase):
    pass

class SequenceUpdate(BaseModel):
    current_value: Optional[int] = Field(None, ge=0)
    prefix: Optional[str] = Field(None, max_length=10)

class SequenceResponse(SequenceBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Pydantic models for DocumentoFaturacao and ItemDocumento
class DocumentItemBase(BaseModel):
    product_id: Optional[int] = None
    item_description: str = Field(..., max_length=255)
    quantity: float = Field(..., gt=0)
    unit_price: float = Field(..., ge=0)
    tax_percent: float = Field(0.0, ge=0)

class DocumentItemCreate(DocumentItemBase):
    pass

class DocumentItemResponse(DocumentItemBase):
    id: int
    document_id: int
    line_subtotal: float
    line_tax: float
    line_total: float
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentBase(BaseModel):
    customer_id: int
    document_type: DocumentType
    due_at: Optional[datetime] = None
    currency_code: str = Field("AOA", max_length=3)
    notes: Optional[str] = Field(None, max_length=255)

class DocumentCreate(DocumentBase):
    items: List[DocumentItemCreate]

class DocumentUpdate(BaseModel):
    status: Optional[DocumentStatus] = None
    notes: Optional[str] = Field(None, max_length=255)

class DocumentResponse(DocumentBase):
    id: int
    sequence_year: int
    sequence_number: int
    document_number: str
    issued_at: datetime
    subtotal: float
    tax_amount: float
    total_amount: float
    status: DocumentStatus
    created_at: datetime
    updated_at: datetime
    items: List[DocumentItemResponse]

    class Config:
        from_attributes = True
