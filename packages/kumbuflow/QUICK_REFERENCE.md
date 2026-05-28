# KumbuFlow - Quick Reference

## 🚀 Comece Aqui

### 1. Setup Rápido (5 min)
```bash
python -m venv venv
source venv/bin/activate           # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Editar .env com credenciais MySQL
mysql -u root -p kumbuflow < db/migrations/001_init_schema.sql
uvicorn app.main:app --reload
```

### 2. Acessar Documentação
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 3. Exemplo de Requisição
```bash
curl -X POST http://localhost:8000/api/v1/customers \
  -H "Content-Type: application/json" \
  -d '{
    "customer_code": "C-001",
    "name": "Cliente Teste",
    "nif": "500000001"
  }'
```

---

## 📚 Documentação Rápida

| Arquivo | Propósito |
|---------|----------|
| **IMPROVEMENTS.md** | Detalhes de todas as mudanças implementadas |
| **API_USAGE_GUIDE.md** | Exemplos completos de uso da API |
| **TESTING_MIGRATION.md** | Como atualizar os testes existentes |
| **EXECUTIVE_SUMMARY.md** | Resumo executivo (antes/depois) |

---

## 🎯 Principais Mudanças

### 1. Paginação Inteligente
```javascript
// GET /api/v1/customers?limit=10&offset=0
{
  "items": [...],      // Resultados
  "total": 157,        // Total de registros
  "page": 1,           // Número da página
  "total_pages": 16,   // Total de páginas
  "has_next": true,    // Há próxima?
  "has_previous": false // Há anterior?
}
```

### 2. Base Repository (DRY)
```python
# Novo - Código reutilizável em todos os módulos
class CustomersRepository(BaseRepository):
    table_name = "customers"
    COLUMNS = "id, customer_code, name, ..."
```

### 3. Validação FK
```python
# Antes: Erro 500 no BD
# Depois: HTTP 400 validado na aplicação
if payload.category_id:
    cursor.execute("SELECT id FROM categories WHERE id = %s")
    if not cursor.fetchone():
        raise HTTPException(400, "Category does not exist")
```

### 4. Custom Validators
```python
# Automático: "c-001" → "C-001"
class CreateCustomerRequest(BaseModel, CustomerValidators):
    customer_code: str
```

---

## 🔍 Endpoints Principais

### Customers
```
POST   /api/v1/customers              # Criar
GET    /api/v1/customers              # Listar (com paginação)
GET    /api/v1/customers/{id}         # Obter
PATCH  /api/v1/customers/{id}         # Atualizar
```

### Products
```
POST   /api/v1/inventory/products     # Criar
GET    /api/v1/inventory/products     # Listar (com paginação)
GET    /api/v1/inventory/products/{id} # Obter
PATCH  /api/v1/inventory/products/{id} # Atualizar
```

---

## 🧪 Atualizar Testes

Os testes precisam ser atualizados para o novo formato de paginação.

**Arquivo:** `tests/test_api_smoke.py`

Mudança principal: `list_customers()` agora retorna `PaginatedResponse`:

```python
# Antes
def _fake_list_customers(limit, offset):
    return []

# Depois
def _fake_list_customers(limit, offset):
    from app.core.pagination import PaginatedResponse
    return PaginatedResponse(items=[], total=0, limit=limit, offset=offset)
```

Veja `TESTING_MIGRATION.md` para instruções completas.

---

## 📊 Comparação Visual

### Antes vs Depois

#### Customers List
```
ANTES:
GET /api/v1/customers?limit=10&offset=0
[customer1, customer2, ...]  ← Sem saber o total

DEPOIS:
GET /api/v1/customers?limit=10&offset=0
{
  "items": [customer1, customer2, ...],
  "total": 157,
  "page": 1,
  "total_pages": 16,
  "has_next": true
}
```

#### Error Handling
```
ANTES:
POST /api/v1/inventory/products
Content-Type: application/json
{"sku": "SKU-001", "category_id": 999, ...}
→ 500 Internal Server Error (foreign key violation)

DEPOIS:
POST /api/v1/inventory/products
Content-Type: application/json
{"sku": "SKU-001", "category_id": 999, ...}
→ 400 Bad Request: "Category ID 999 does not exist"
```

---

## 💡 Tips & Tricks

### Navegação com Paginação (Python)
```python
import requests

page = 1
while True:
    response = requests.get(
        "http://localhost:8000/api/v1/customers",
        params={"limit": 25, "offset": (page - 1) * 25}
    )
    data = response.json()
    
    # Processar items
    for item in data["items"]:
        print(item)
    
    if not data["has_next"]:
        break
    page += 1
```

### Normalização de Dados (Automática)
```python
# Cliente envia
{"customer_code": "c-001", "nif": "500000001"}

# API recebe e normaliza
# customer_code: "c-001" → "C-001" (automático)
# nif: "500000001" → "500000001" (mantém)

# BD armazena normalizado
```

### Validação de FK (Automática)
```python
# Sem criar categoria antes
POST /api/v1/inventory/products
{"sku": "SKU-001", "category_id": 999, ...}
→ 400: "Category ID 999 does not exist"

# Com categoria criada
INSERT INTO categories (name) VALUES ("Eletrônicos");
POST /api/v1/inventory/products
{"sku": "SKU-001", "category_id": 1, ...}
→ 201: Created
```

---

## ❓ FAQ

**P: Por que o teste falha agora?**  
R: Porque `list_customers()` retorna `PaginatedResponse`, não uma lista. Veja `TESTING_MIGRATION.md`.

**P: Como navegar entre páginas?**  
R: Use `limit` e `offset`. Exemplo: Página 2 com 25 itens = `limit=25&offset=25`.

**P: A API é segura?**  
R: Sim! Validação em 3 camadas: Pydantic → Service → Repository.

**P: Posso usar a API em produção?**  
R: Com cuidado - faltam autenticação, rate limiting e CORS. Veja "Próximos Passos".

**P: Onde está a documentação do BD?**  
R: Em `db/migrations/001_init_schema.sql` - schema bem comentado.

---

## 🎯 Checklist: Começar a Usar

- [ ] Executar `pip install -r requirements.txt`
- [ ] Copiar `.env.example` para `.env`
- [ ] Preencher credenciais MySQL em `.env`
- [ ] Executar migração SQL
- [ ] Rodar `uvicorn app.main:app --reload`
- [ ] Acessar `http://localhost:8000/docs`
- [ ] Testar criar um cliente
- [ ] Testar listar com paginação
- [ ] Ler `API_USAGE_GUIDE.md` para mais exemplos
- [ ] Atualizar testes conforme `TESTING_MIGRATION.md`

---

## 📞 Próximos Passos

1. **Imediato:** Atualizar testes (`TESTING_MIGRATION.md`)
2. **Semana 1:** Implementar autenticação JWT
3. **Semana 2:** Adicionar rate limiting
4. **Mês 1:** Refatorar módulo de Billing

---

**Última atualização:** 2026-04-28  
**Versão:** 0.2.0  
**Status:** ✅ Em produção local
