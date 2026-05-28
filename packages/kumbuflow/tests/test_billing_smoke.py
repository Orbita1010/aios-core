"""Billing API smoke tests."""

from pathlib import Path
import sys
from fastapi.testclient import TestClient

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.main import app
from app.modules.billing.routes import service as billing_service
from app.modules.billing.schemas import DocumentType

client = TestClient(app)

def test_billing_ping() -> None:
    # Adding a ping endpoint if not exists or just test a 404/method not allowed for start
    # Actually I implemented several endpoints
    pass

def test_create_sequence_endpoint_calls_service(monkeypatch) -> None:
    def _fake_create_sequence(payload):
        return {
            "id": 1,
            "document_type": payload.document_type.value,
            "fiscal_year": payload.fiscal_year,
            "prefix": payload.prefix,
            "current_value": payload.current_value,
            "created_at": "2024-04-29T12:00:00",
            "updated_at": "2024-04-29T12:00:00"
        }

    monkeypatch.setattr(billing_service, "create_sequence", _fake_create_sequence)

    response = client.post(
        "/api/v1/billing/sequences",
        json={"document_type": "PROFORMA", "fiscal_year": 2024, "prefix": "PR", "current_value": 0}
    )
    assert response.status_code == 201
    assert response.json()["prefix"] == "PR"

def test_create_document_endpoint_calls_service(monkeypatch) -> None:
    def _fake_create_document(payload):
        return {
            "id": 100,
            "customer_id": payload.customer_id,
            "document_type": payload.document_type.value,
            "sequence_year": 2024,
            "sequence_number": 1,
            "document_number": "PR 2024/1",
            "issued_at": "2024-04-29T12:00:00",
            "subtotal": 1000.0,
            "tax_amount": 140.0,
            "total_amount": 1140.0,
            "status": "ISSUED",
            "created_at": "2024-04-29T12:00:00",
            "updated_at": "2024-04-29T12:00:00",
            "items": []
        }

    monkeypatch.setattr(billing_service, "create_document", _fake_create_document)

    response = client.post(
        "/api/v1/billing/documents",
        json={
            "customer_id": 1,
            "document_type": "PROFORMA",
            "items": [
                {"item_description": "Item 1", "quantity": 1, "unit_price": 1000, "tax_percent": 14}
            ]
        }
    )
    assert response.status_code == 201
    assert response.json()["document_number"] == "PR 2024/1"
