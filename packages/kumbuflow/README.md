# KumbuFlow API (FastAPI)

Boilerplate inicial do subprojeto `KumbuFlow` para ERP Lite (Angola), com foco em:

- **Clientes** (CRUD com validações)
- **Inventário** (Produtos e categorias)
- **Faturação** (Documentos de venda, sequências)

## 🆕 Melhorias Recentes (2026-04-28)

### ✨ Refatoração Completa
- ✅ **Base Repository** - Elimina duplicação entre módulos
- ✅ **Paginação Inteligente** - Retorna `total`, `page`, `has_next`, etc.
- ✅ **Validadores Customizados** - Normalização automática de dados
- ✅ **FK Validation** - Valida chaves estrangeiras antes de inserir
- ✅ **Documentação OpenAPI** - Todos os campos descritos
- ✅ **Tratamento de Duplicatas** - HTTP 409 em vez de erro 500

**Leia:** [`IMPROVEMENTS.md`](IMPROVEMENTS.md) para detalhes completos.

## Estrutura

```text
packages/kumbuflow/
  app/
    api/
      routes/              ← Health check
    core/
      config.py            ← Configuração via .env
      errors.py            ← Exception handlers
      logging.py           ← Request/response logging
      pagination.py        ← Modelo paginado (NOVO)
      validators.py        ← Validadores customizados (NOVO)
    db/
      base_repository.py   ← BaseRepository genérico (NOVO)
      mysql.py             ← Conexão MySQL
    modules/
      customers/           ← Clientes CRUD
      inventory/           ← Produtos CRUD
      billing/             ← Documentos de venda
    main.py                ← Inicialização FastAPI
  db/
    migrations/
      001_init_schema.sql  ← Esquema inicial
  tests/
    test_api_smoke.py      ← Testes (precisa de atualização)
  requirements.txt
  .env.example
  README.md
  IMPROVEMENTS.md          ← Mudanças implementadas (NOVO)
  API_USAGE_GUIDE.md       ← Exemplos de uso (NOVO)
  TESTING_MIGRATION.md     ← Guia para atualizar testes (NOVO)
```

## Setup Rápido

### 1. Ambiente Virtual
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

### 2. Dependências
```bash
pip install -r requirements.txt
```

### 3. Configuração
```bash
cp .env.example .env
# Editar .env com credenciais MySQL
```

### 4. Banco de Dados
```bash
mysql -u root -p kumbuflow < db/migrations/001_init_schema.sql
```

### 5. Rodar API
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## 📍 Endpoints

### Health
- `GET /health` - Status da API e DB

### Customers (Clientes)
- `POST /api/v1/customers` - Criar cliente
- `GET /api/v1/customers` - Listar com paginação
- `GET /api/v1/customers/{id}` - Obter cliente
- `PATCH /api/v1/customers/{id}` - Atualizar cliente
- `GET /api/v1/customers/ping` - Module health

### Inventory (Produtos)
- `POST /api/v1/inventory/products` - Criar produto
- `GET /api/v1/inventory/products` - Listar com paginação
- `GET /api/v1/inventory/products/{id}` - Obter produto
- `PATCH /api/v1/inventory/products/{id}` - Atualizar produto
- `GET /api/v1/inventory/ping` - Module health

### Billing (Faturação)
- `POST /api/v1/billing/sequences/next` - Próxima sequência
- `POST /api/v1/billing/documents` - Criar documento
- `GET /api/v1/billing/documents/{id}` - Obter documento
- `GET /api/v1/billing/ping` - Module health

## 🧪 Testes

```bash
# Rodar testes
pytest tests/test_api_smoke.py -v

# ⚠️ Nota: Testes precisam ser atualizados para nova estrutura de paginação
# Leia: TESTING_MIGRATION.md
```

## 📚 Documentação

- **API Interactive:** `http://localhost:8000/docs` (Swagger UI)
- **ReDoc:** `http://localhost:8000/redoc`
- **OpenAPI JSON:** `http://localhost:8000/openapi.json`
- **Guia de Uso:** [`API_USAGE_GUIDE.md`](API_USAGE_GUIDE.md)
- **Mudanças:** [`IMPROVEMENTS.md`](IMPROVEMENTS.md)
- **Migração de Testes:** [`TESTING_MIGRATION.md`](TESTING_MIGRATION.md)

## 🔍 Exemplo de Uso (Python)

```python
import requests

# Criar cliente
response = requests.post(
    "http://localhost:8000/api/v1/customers",
    json={
        "customer_code": "C-001",
        "name": "Empresa XYZ",
        "nif": "500000001",
        "email": "contato@xyz.com"
    }
)
customer = response.json()
print(f"Cliente criado: {customer['id']}")

# Listar com paginação
response = requests.get(
    "http://localhost:8000/api/v1/customers",
    params={"limit": 10, "offset": 0}
)
data = response.json()
print(f"Total: {data['total']}, Página: {data['page']}/{data['total_pages']}")
print(f"Próxima página? {data['has_next']}")
```

## 🏗️ Arquitetura

### Layers

```
Routes (FastAPI path operations)
  ↓
Services (Business logic, transactions)
  ↓
Repositories (CRUD operations)
  ↓
MySQL (Database)
```

### Validação

```
Route → Pydantic Schemas (com Validators)
             ↓
        Service Layer (FK validation, duplicates)
             ↓
        Repository (Database constraints)
```

## 🔐 Segurança

- ✅ Parâmetros preparados (sem SQL injection)
- ✅ Validação de entrada com Pydantic
- ✅ FK validation antes de inserir
- ✅ Request ID tracking para debugging
- ⏳ *Autenticação e CORS (em desenvolvimento)*

## 🚀 Próximas Melhorias

- [ ] Autenticação (JWT)
- [ ] CORS configuration
- [ ] Rate limiting
- [ ] Connection pooling
- [ ] Logging estruturado (JSON)
- [ ] Testes de integração
- [ ] Migration framework (Alembic)
- [ ] Soft-delete para todos os módulos
- [ ] Billing module refactor

## 📝 Variáveis de Ambiente

```env
# Host/Port
KUMBUFLOW_API_HOST=0.0.0.0
KUMBUFLOW_API_PORT=8000

# MySQL
KUMBUFLOW_DB_HOST=localhost
KUMBUFLOW_DB_PORT=3306
KUMBUFLOW_DB_USER=root
KUMBUFLOW_DB_PASSWORD=change_me
KUMBUFLOW_DB_NAME=kumbuflow
```

## 📄 Licença

Veja [`LICENSE`](../../LICENSE)
