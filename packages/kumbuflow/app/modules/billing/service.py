from app.modules.fiscal.service import validate_nif
from app.modules.fiscal.service import validate_iva
from fastapi import HTTPException
from mysql.connector import Error as MySQLError
from datetime import datetime
from typing import Optional

from app.db.mysql import mysql_connection
from app.core.pagination import PaginatedResponse
from app.modules.billing.repository import SequencesRepository, DocumentsRepository, DocumentItemsRepository
from app.modules.billing.invoice_service import InvoiceService
from app.modules.billing.schemas import (
    SequenceCreate, SequenceUpdate, SequenceResponse,
    DocumentCreate, DocumentUpdate, DocumentResponse,
    DocumentItemResponse
)

class BillingService:
    def __init__(
        self,
        seq_repo: SequencesRepository | None = None,
        doc_repo: DocumentsRepository | None = None,
        item_repo: DocumentItemsRepository | None = None
    ) -> None:
        self.seq_repo = seq_repo or SequencesRepository()
        self.doc_repo = doc_repo or DocumentsRepository()
        self.item_repo = item_repo or DocumentItemsRepository()

    # --- Sequences ---

    def create_sequence(self, payload: SequenceCreate) -> SequenceResponse:
        """Create a new billing sequence."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Check if sequence already exists
                    existing = self.seq_repo.get_sequence_by_type_and_year(
                        cursor, payload.document_type.value, payload.fiscal_year
                    )
                    if existing:
                        raise HTTPException(
                            status_code=409,
                            detail=f"Sequence for {payload.document_type.value} in {payload.fiscal_year} already exists.",
                        )

                    seq_id = self.seq_repo.create(cursor, payload.model_dump())
                    row = self.seq_repo.get_by_id(cursor, seq_id, self.seq_repo.COLUMNS)

            if not row:
                raise HTTPException(status_code=500, detail="Failed to load created sequence.")

            return SequenceResponse(**row)
        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def get_sequence(self, sequence_id: int) -> SequenceResponse:
        """Get a sequence by ID."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                row = self.seq_repo.get_by_id(cursor, sequence_id, self.seq_repo.COLUMNS)

        if not row:
            raise HTTPException(status_code=404, detail="Sequence not found.")
        return SequenceResponse(**row)

    def update_sequence(self, sequence_id: int, payload: SequenceUpdate) -> SequenceResponse:
        """Update a sequence."""
        update_fields = payload.model_dump(exclude_none=True)
        if not update_fields:
            return self.get_sequence(sequence_id)

        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    self.seq_repo.update(cursor, sequence_id, update_fields)
                    row = self.seq_repo.get_by_id(cursor, sequence_id, self.seq_repo.COLUMNS)

            if not row:
                raise HTTPException(status_code=404, detail="Sequence not found.")
            return SequenceResponse(**row)
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    # --- Documents ---

    def create_document(self, payload: DocumentCreate) -> DocumentResponse:
        """Create a new billing document with sequential numbering."""
        current_year = datetime.now().year
        
        try:
            with mysql_connection() as connection:
                connection.start_transaction()
                with connection.cursor(dictionary=True) as cursor:
                    # 1. Validate customer NIF (placeholder for actual implementation)
                    # if not validate_nif(payload.customer_nif):
                    #     raise HTTPException(status_code=400, detail="Invalid Customer NIF.")

                    # 2. Get and lock sequence
                    seq = self.seq_repo.get_sequence_by_type_and_year(
                        cursor, payload.document_type.value, current_year, lock=True
                    )
                    if not seq:
                        raise HTTPException(
                            status_code=400,
                            detail=f"No sequence defined for {payload.document_type.value} in {current_year}."
                        )
                    
                    next_val = seq["current_value"] + 1
                    document_number = f"{seq['prefix']} {current_year}/{next_val}"

                    # 2. Increment sequence
                    self.seq_repo.increment_value(cursor, seq["id"])

                    # 3. Calculate totals
                    subtotal = 0.0
                    tax_amount = 0.0
                    items_to_create = []

                    for item in payload.items:
                        line_subtotal = item.quantity * item.unit_price
                        line_tax = line_subtotal * (item.tax_percent / 100.0)
                        line_total = line_subtotal + line_tax
                        
                        subtotal += line_subtotal
                        tax_amount += line_tax
                        
                        items_to_create.append({
                            "product_id": item.product_id,
                            "item_description": item.item_description,
                            "quantity": item.quantity,
                            "unit_price": item.unit_price,
                            "tax_percent": item.tax_percent,
                            "line_subtotal": line_subtotal,
                            "line_tax": line_tax,
                            "line_total": line_total
                        })

                    total_amount = subtotal + tax_amount

                    # 4. Create document
                    doc_fields = {
                        "document_type": payload.document_type.value,
                        "sequence_year": current_year,
                        "sequence_number": next_val,
                        "document_number": document_number,
                        "customer_id": payload.customer_id,
                        "due_at": payload.due_at,
                        "currency_code": payload.currency_code,
                        "subtotal": subtotal,
                        "tax_amount": tax_amount,
                        "total_amount": total_amount,
                        "status": "ISSUED", # Start as ISSUED for now as per simple flow
                        "notes": payload.notes
                    }
                    doc_id = self.doc_repo.create(cursor, doc_fields)

                    # 5. Create items
                    for item_fields in items_to_create:
                        item_fields["document_id"] = doc_id
                        self.item_repo.create(cursor, item_fields)

                connection.commit()
                
                # Fetch full document with items for response
                return self.get_document(doc_id)

        except HTTPException:
            raise
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def get_document(self, document_id: int) -> DocumentResponse:
        """Get a document by ID with its items."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                doc_row = self.doc_repo.get_document_by_id(cursor, document_id)
                if not doc_row:
                    raise HTTPException(status_code=404, detail="Document not found.")
                
                item_rows = self.item_repo.list_items_by_document_id(cursor, document_id)

        doc_row["items"] = item_rows
        return DocumentResponse(**doc_row)

    def update_document(self, document_id: int, payload: DocumentUpdate) -> DocumentResponse:
        """Update document status or notes."""
        update_fields = payload.model_dump(exclude_none=True)
        if not update_fields:
            return self.get_document(document_id)

        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    if "status" in update_fields:
                        update_fields["status"] = update_fields["status"].value
                    
                    success = self.doc_repo.update(cursor, document_id, update_fields)
                    if not success:
                         raise HTTPException(status_code=404, detail="Document not found.")

            return self.get_document(document_id)
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def list_documents(
        self,
        limit: int = 10,
        offset: int = 0,
        customer_id: Optional[int] = None,
        status: Optional[str] = None,
    ) -> PaginatedResponse[DocumentResponse]:
        """List documents with pagination and optional filters."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Build WHERE clause
                    where_conditions = []
                    params = []
                    
                    if customer_id is not None:
                        where_conditions.append("customer_id = %s")
                        params.append(customer_id)
                    
                    if status is not None:
                        where_conditions.append("status = %s")
                        params.append(status)
                    
                    where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
                    
                    # Get total count
                    count_query = f"SELECT COUNT(*) as total FROM {self.doc_repo.table_name} WHERE {where_clause}"
                    cursor.execute(count_query, params)
                    total = cursor.fetchone()["total"]
                    
                    # Get paginated results
                    list_query = f"SELECT {self.doc_repo.COLUMNS} FROM {self.doc_repo.table_name} WHERE {where_clause} ORDER BY issued_at DESC LIMIT %s OFFSET %s"
                    cursor.execute(list_query, params + [limit, offset])
                    doc_rows = cursor.fetchall()
                    
                    # Fetch items for each document
                    documents = []
                    for doc_row in doc_rows:
                        item_rows = self.item_repo.list_items_by_document_id(cursor, doc_row["id"])
                        doc_row["items"] = item_rows
                        documents.append(DocumentResponse(**doc_row))
                    
                    return PaginatedResponse(
                        items=documents,
                        total=total,
                        limit=limit,
                        offset=offset
                    )
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def delete_document(self, document_id: int) -> None:
        """Soft delete a document."""
        try:
            with mysql_connection() as connection:
                with connection.cursor(dictionary=True) as cursor:
                    # Mark as CANCELLED instead of hard delete
                    success = self.doc_repo.update(
                        cursor,
                        document_id,
                        {"status": "CANCELLED"}
                    )
                    if not success:
                        raise HTTPException(status_code=404, detail="Document not found.")
        except MySQLError as exc:
            raise HTTPException(status_code=400, detail=f"Database error: {exc.msg}") from exc

    def generate_invoice_pdf(self, document_id: int, output_path: str) -> str:
        """Generate PDF invoice for a document."""
        try:
            document = self.get_document(document_id)
            
            # Prepare order data for template
            order_data = {
                "document_number": document.document_number,
                "issued_at": document.issued_at.strftime("%d/%m/%Y"),
                "due_at": document.due_at.strftime("%d/%m/%Y") if document.due_at else "-",
                "customer_id": document.customer_id,
                "currency_code": document.currency_code,
                "items": [
                    {
                        "description": item.item_description,
                        "quantity": item.quantity,
                        "unit_price": item.unit_price,
                        "tax_percent": item.tax_percent,
                        "line_total": item.line_total
                    }
                    for item in document.items
                ],
                "subtotal": document.subtotal,
                "tax_amount": document.tax_amount,
                "total_amount": document.total_amount,
            }
            
            # Generate PDF
            invoice_service = InvoiceService()
            invoice_service.generate_invoice_pdf(order_data, output_path)
            
            return output_path
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {str(exc)}") from exc
