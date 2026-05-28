# KumbuFlow API - Guia de Uso

## 🚀 Quick Start

### Setup

```bash
# 1. Criar ambiente virtual
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 2. Instalar dependências
pip install -r requirements.txt

# 3. Configurar .env
cp .env.example .env
# Editar .env com credenciais MySQL

# 4. Rodar migrações (manual - executar 001_init_schema.sql no MySQL)
mysql -u root -p kumbuflow < db/migrations/001_init_schema.sql

# 5. Iniciar servidor
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API estará disponível em: `http://localhost:8000`

---

## 📚 Exemplos de Uso

### Health Check

```bash
curl http://localhost:8000/health
```

**Response:**
```json
{
  "status": "ok",
  "database": "up"
}
```

---

### Customers (Clientes)

#### 1. Criar Cliente

```bash
curl -X POST http://localhost:8000/api/v1/customers \
  -H "Content-Type: application/json" \
  -d '{
    "customer_code": "C-001",
    "name": "Empresa XYZ Lda",
    "nif": "500000001",
    "phone": "+244 923 123 456",
    "email": "contato@xyz.com",
    "address": "Rua da Liberdade, 123, Luanda"
  }'
```

**Response (201 Created):**
```json
{
  "id": 1,
  "customer_code": "C-001",
  "name": "Empresa XYZ Lda",
  "nif": "500000001",
  "phone": "+244 923 123 456",
  "email": "contato@xyz.com",
  "address": "Rua da Liberdade, 123, Luanda",
  "is_active": true
}
```

#### 2. Listar Clientes (com Paginação)

```bash
# Página 1 (primeiros 10 clientes)
curl http://localhost:8000/api/v1/customers?limit=10&offset=0

# Página 2 (próximos 10)
curl http://localhost:8000/api/v1/customers?limit=10&offset=10

# Aumentar limit para 50 por página
curl http://localhost:8000/api/v1/customers?limit=50&offset=0
```

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "customer_code": "C-001",
      "name": "Empresa XYZ Lda",
      "nif": "500000001",
      "phone": "+244 923 123 456",
      "email": "contato@xyz.com",
      "address": "Rua da Liberdade, 123, Luanda",
      "is_active": true
    }
  ],
  "total": 157,
  "limit": 10,
  "offset": 0,
  "page": 1,
  "total_pages": 16,
  "has_next": true,
  "has_previous": false
}
```

#### 3. Obter Cliente Específico

```bash
curl http://localhost:8000/api/v1/customers/1
```

**Response:**
```json
{
  "id": 1,
  "customer_code": "C-001",
  "name": "Empresa XYZ Lda",
  "nif": "500000001",
  "phone": "+244 923 123 456",
  "email": "contato@xyz.com",
  "address": "Rua da Liberdade, 123, Luanda",
  "is_active": true
}
```

#### 4. Atualizar Cliente

```bash
curl -X PATCH http://localhost:8000/api/v1/customers/1 \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+244 923 999 999",
    "name": "Empresa XYZ Angola Lda"
  }'
```

**Response:**
```json
{
  "id": 1,
  "customer_code": "C-001",
  "name": "Empresa XYZ Angola Lda",
  "nif": "500000001",
  "phone": "+244 923 999 999",
  "email": "contato@xyz.com",
  "address": "Rua da Liberdade, 123, Luanda",
  "is_active": true
}
```

---

### Inventory (Produtos)

#### 1. Criar Produto

```bash
curl -X POST http://localhost:8000/api/v1/inventory/products \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "SKU-001",
    "name": "Laptop Dell XPS 15",
    "description": "Laptop de alta performance",
    "unit_price": "2500.00",
    "unit_of_measure": "UN",
    "category_id": 1
  }'
```

**Response (201 Created):**
```json
{
  "id": 1,
  "sku": "SKU-001",
  "category_id": 1,
  "name": "Laptop Dell XPS 15",
  "description": "Laptop de alta performance",
  "unit_price": 2500.00,
  "unit_of_measure": "UN",
  "is_active": true
}
```

#### 2. Listar Produtos (com Paginação)

```bash
curl http://localhost:8000/api/v1/inventory/products?limit=20&offset=0
```

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "sku": "SKU-001",
      "category_id": 1,
      "name": "Laptop Dell XPS 15",
      "description": "Laptop de alta performance",
      "unit_price": 2500.00,
      "unit_of_measure": "UN",
      "is_active": true
    }
  ],
  "total": 42,
  "limit": 20,
  "offset": 0,
  "page": 1,
  "total_pages": 3,
  "has_next": true,
  "has_previous": false
}
```

#### 3. Obter Produto Específico

```bash
curl http://localhost:8000/api/v1/inventory/products/1
```

#### 4. Atualizar Produto

```bash
curl -X PATCH http://localhost:8000/api/v1/inventory/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "unit_price": "2450.00"
  }'
```

---

## 🔍 Recursos Novos

### Paginação Inteligente

A resposta de listagem agora inclui:

- **`items`** - Array com os resultados
- **`total`** - Total de registros (COUNT)
- **`limit`** - Items por página (solicitado)
- **`offset`** - Offset usado
- **`page`** - Número da página (1-indexed)
- **`total_pages`** - Total de páginas
- **`has_next`** - Boolean indicando se há próxima página
- **`has_previous`** - Boolean indicando se há página anterior

**Exemplo de navegação:**

```python
import requests

# Página 1
page = 1
limit = 25
offset = (page - 1) * limit

response = requests.get(
    "http://localhost:8000/api/v1/customers",
    params={"limit": limit, "offset": offset}
)

data = response.json()
print(f"Página {data['page']} de {data['total_pages']}")
print(f"Total de clientes: {data['total']}")

if data['has_next']:
    print("Há próxima página")
    # Buscar próxima página...
```

---

## ⚠️ Códigos de Erro

| Código | Significado | Exemplo |
|--------|-----------|---------|
| `200` | OK | GET, PATCH bem-sucedidos |
| `201` | Criado | POST bem-sucedido |
| `400` | Erro de validação | NIF inválido, Category ID não existe |
| `404` | Não encontrado | Cliente/Produto não existe |
| `409` | Conflito | Customer code/SKU já existe |
| `500` | Erro interno | Falha inesperada |

---

## 🧪 Testes com Python

```python
import requests
from decimal import Decimal

BASE_URL = "http://localhost:8000"

# 1. Criar cliente
customer_response = requests.post(
    f"{BASE_URL}/api/v1/customers",
    json={
        "customer_code": "TEST-001",
        "name": "Cliente Teste",
        "nif": "500000099",
        "phone": "+244 923 000 000",
        "email": "teste@exemplo.com"
    }
)
assert customer_response.status_code == 201
customer = customer_response.json()
customer_id = customer["id"]

# 2. Listar clientes com paginação
list_response = requests.get(
    f"{BASE_URL}/api/v1/customers",
    params={"limit": 10, "offset": 0}
)
assert list_response.status_code == 200
data = list_response.json()
assert "total" in data
assert "page" in data
assert len(data["items"]) <= 10

# 3. Atualizar cliente
update_response = requests.patch(
    f"{BASE_URL}/api/v1/customers/{customer_id}",
    json={"name": "Cliente Teste Atualizado"}
)
assert update_response.status_code == 200

print("✅ Todos os testes passaram!")
```

---

## 📖 Swagger/OpenAPI

Acesse a documentação interativa:

```
http://localhost:8000/docs              # Swagger UI
http://localhost:8000/redoc             # ReDoc
http://localhost:8000/openapi.json      # OpenAPI JSON
```

---

## 🐛 Troubleshooting

### Erro: "Connection refused"
Certifique-se de que o MySQL está rodando e as credenciais em `.env` estão corretas.

### Erro: "Category ID X does not exist"
Crie uma categoria primeiro:
```sql
INSERT INTO categories (name) VALUES ('Eletrônicos');
```

### Erro: "Customer code 'C-001' already exists"
Use um customer_code único. Códigos são case-insensitive e transformados para MAIÚSCULAS.

---

**Última atualização:** 2026-04-28
