"""Basic API smoke tests."""

from pathlib import Path
import sys

from fastapi.testclient import TestClient

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.core.pagination import PaginatedResponse
from app.main import app
from app.modules.customers.routes import service as customers_service
from app.modules.customers.schemas import CustomerResponse

client = TestClient(app)


def test_health_endpoint_returns_status() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert "status" in payload
    assert payload["database"] in {"up", "down"}


def test_customers_list_endpoint_supports_pagination(monkeypatch) -> None:
    def _fake_list_customers(limit: int, offset: int):
        assert limit == 10
        assert offset == 5
        return PaginatedResponse[CustomerResponse](
            items=[],
            total=0,
            limit=limit,
            offset=offset
        )

    monkeypatch.setattr(customers_service, "list_customers", _fake_list_customers)

    response = client.get("/api/v1/customers?limit=10&offset=5")
    assert response.status_code == 200
    data = response.json()
    assert data["items"] == []
    assert data["total"] == 0
    assert data["limit"] == 10
    assert data["offset"] == 5


def test_customer_patch_endpoint_calls_service(monkeypatch) -> None:
    def _fake_update_customer(customer_id: int, payload):
        assert customer_id == 3
        assert payload.name == "Cliente Atualizado"
        return {
            "id": 3,
            "customer_code": "C-003",
            "name": "Cliente Atualizado",
            "nif": "500000003",
            "phone": None,
            "email": None,
            "address": None,
            "is_active": True,
        }

    monkeypatch.setattr(customers_service, "update_customer", _fake_update_customer)

    response = client.patch("/api/v1/customers/3", json={"name": "Cliente Atualizado"})
    assert response.status_code == 200
    assert response.json()["name"] == "Cliente Atualizado"
