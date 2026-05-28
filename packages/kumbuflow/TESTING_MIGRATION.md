# KumbuFlow - Guia de Migração para Novos Testes

## 📝 Atualizações Necessárias em `tests/test_api_smoke.py`

### Mudança Principal: Retorno de `list_*()` agora é `PaginatedResponse`

Todos os testes que usam `list_customers()` ou `list_products()` precisam ser atualizados.

---

## Teste 1: `test_customers_list_endpoint_supports_pagination`

### ❌ Antes (Quebrado)

```python
def test_customers_list_endpoint_supports_pagination(monkeypatch) -> None:
    def _fake_list_customers(limit: int, offset: int):
        assert limit == 10
        assert offset == 5
        return []  # ❌ Retorna lista, não PaginatedResponse

    monkeypatch.setattr(customers_service, "list_customers", _fake_list_customers)

    response = client.get("/api/v1/customers?limit=10&offset=5")
    assert response.status_code == 200
    assert response.json() == []  # ❌ Falha aqui - JSON tem estrutura diferente
```

### ✅ Depois (Corrigido)

```python
def test_customers_list_endpoint_supports_pagination(monkeypatch) -> None:
    from app.core.pagination import PaginatedResponse
    from app.modules.customers.schemas import CustomerResponse

    def _fake_list_customers(limit: int, offset: int):
        assert limit == 10
        assert offset == 5
        return PaginatedResponse(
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
```

---

## Teste 2: `test_products_list_endpoint_supports_pagination`

### ❌ Antes (Quebrado)

```python
def test_products_list_endpoint_supports_pagination(monkeypatch) -> None:
    def _fake_list_products(limit: int, offset: int):
        assert limit == 15
        assert offset == 0
        return []  # ❌ Retorna lista

    monkeypatch.setattr(inventory_service, "list_products", _fake_list_products)

    response = client.get("/api/v1/inventory/products?limit=15&offset=0")
    assert response.status_code == 200
    assert response.json() == []  # ❌ Falha
```

### ✅ Depois (Corrigido)

```python
def test_products_list_endpoint_supports_pagination(monkeypatch) -> None:
    from app.core.pagination import PaginatedResponse

    def _fake_list_products(limit: int, offset: int):
        assert limit == 15
        assert offset == 0
        return PaginatedResponse(
            items=[],
            total=0,
            limit=limit,
            offset=offset
        )

    monkeypatch.setattr(inventory_service, "list_products", _fake_list_products)

    response = client.get("/api/v1/inventory/products?limit=15&offset=0")
    assert response.status_code == 200
    data = response.json()
    assert data["items"] == []
    assert data["total"] == 0
    assert data["limit"] == 15
    assert data["offset"] == 0
```

---

## Teste 3 e 4: Patches (Sem Mudanças Necessárias)

Os testes de patch funcionam normalmente, pois retornam uma resposta única, não paginada:

```python
def test_customer_patch_endpoint_calls_service(monkeypatch) -> None:
    # ✅ Este permanece igual
    def _fake_update_customer(customer_id: int, payload):
        # ... retorna CustomerResponse normalmente
        pass
```

---

## 🎯 Template Atualizado

Salve como `tests/test_api_smoke.py`:

```python
"""Basic API smoke tests (UPDATED)."""

from pathlib import Path
from decimal import Decimal
import sys

from fastapi.testclient import TestClient

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.main import app
from app.core.pagination import PaginatedResponse
from app.modules.customers.routes import service as customers_service
from app.modules.inventory.routes import service as inventory_service

client = TestClient(app)


def test_health_endpoint_returns_status() -> None:
    """Health check endpoint should return status."""
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert "status" in payload
    assert payload["database"] in {"up", "down"}


def test_customers_list_endpoint_supports_pagination(monkeypatch) -> None:
    """Customers list should return paginated response."""
    def _fake_list_customers(limit: int, offset: int):
        assert limit == 10
        assert offset == 5
        return PaginatedResponse(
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


def test_products_list_endpoint_supports_pagination(monkeypatch) -> None:
    """Products list should return paginated response."""
    def _fake_list_products(limit: int, offset: int):
        assert limit == 15
        assert offset == 0
        return PaginatedResponse(
            items=[],
            total=0,
            limit=limit,
            offset=offset
        )

    monkeypatch.setattr(inventory_service, "list_products", _fake_list_products)

    response = client.get("/api/v1/inventory/products?limit=15&offset=0")
    assert response.status_code == 200
    data = response.json()
    assert data["items"] == []
    assert data["total"] == 0
    assert data["limit"] == 15
    assert data["offset"] == 0


def test_customer_patch_endpoint_calls_service(monkeypatch) -> None:
    """Patch endpoint should update customer."""
    def _fake_update_customer(customer_id: int, payload):
        assert customer_id == 3
        assert payload.name == "Cliente Atualizado"
        from app.modules.customers.schemas import CustomerResponse
        return CustomerResponse(
            id=3,
            customer_code="C-003",
            name="Cliente Atualizado",
            nif="500000003",
            phone=None,
            email=None,
            address=None,
            is_active=True,
        )

    monkeypatch.setattr(customers_service, "update_customer", _fake_update_customer)

    response = client.patch("/api/v1/customers/3", json={"name": "Cliente Atualizado"})
    assert response.status_code == 200
    assert response.json()["name"] == "Cliente Atualizado"


def test_product_patch_endpoint_calls_service(monkeypatch) -> None:
    """Patch endpoint should update product."""
    def _fake_update_product(product_id: int, payload):
        assert product_id == 7
        assert str(payload.unit_price) == "1000"
        from app.modules.inventory.schemas import ProductResponse
        return ProductResponse(
            id=7,
            sku="SKU-007",
            category_id=None,
            name="Produto 7",
            description=None,
            unit_price=Decimal("1000.00"),
            unit_of_measure="UN",
            is_active=True,
        )

    monkeypatch.setattr(inventory_service, "update_product", _fake_update_product)

    response = client.patch("/api/v1/inventory/products/7", json={"unit_price": 1000})
    assert response.status_code == 200
    assert response.json()["id"] == 7
```

---

## ✅ Checklist de Migração

- [ ] Importar `PaginatedResponse` nos testes
- [ ] Atualizar `_fake_list_customers()` para retornar `PaginatedResponse`
- [ ] Atualizar `_fake_list_products()` para retornar `PaginatedResponse`
- [ ] Mudar assertions de `response.json() == []` para `response.json()["items"] == []`
- [ ] Adicionar assertions para `total`, `limit`, `offset`
- [ ] Rodar testes: `pytest tests/test_api_smoke.py -v`
- [ ] Verificar que todos passam ✅

---

## 🚀 Executar Testes

```bash
# Após atualizar test_api_smoke.py
pytest tests/test_api_smoke.py -v

# Esperado:
# test_health_endpoint_returns_status PASSED
# test_customers_list_endpoint_supports_pagination PASSED
# test_products_list_endpoint_supports_pagination PASSED
# test_customer_patch_endpoint_calls_service PASSED
# test_product_patch_endpoint_calls_service PASSED
#
# ===== 5 passed in 0.15s =====
```

---

## 📚 Referência Rápida

### Estrutura PaginatedResponse

```python
{
  "items": [              # Array de resultados
    {...},
    {...}
  ],
  "total": 157,           # Total de registros
  "limit": 10,            # Items por página
  "offset": 0,            # Offset usado
  "page": 1,              # Número da página (1-indexed)
  "total_pages": 16,      # Total de páginas
  "has_next": true,       # Boolean
  "has_previous": false   # Boolean
}
```

### Validar Resposta Paginada

```python
response = client.get("/api/v1/customers?limit=10&offset=0")
data = response.json()

# Validações úteis
assert isinstance(data["items"], list)
assert isinstance(data["total"], int)
assert data["page"] > 0
assert data["total_pages"] > 0
assert data["limit"] > 0
assert data["offset"] >= 0
```

---

**Data:** 2026-04-28  
**Status:** ✅ Pronto para implementar
