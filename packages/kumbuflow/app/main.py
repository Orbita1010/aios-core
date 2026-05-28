"""FastAPI application entrypoint for KumbuFlow."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

import logging

from app.api.routes.health import router as health_router
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging, register_request_logging
from app.db.mysql import mysql_connection
from app.modules.auth.routes import router as auth_router
from app.modules.auth.service import AuthService
from app.modules.billing.routes import router as billing_router
from app.modules.customers.routes import router as customers_router
from app.modules.fiscal.routes import router as fiscal_router
from app.modules.inventory.routes import router as inventory_router
from app.modules.orders.routes import router as orders_router
from app.modules.reports.routes import router as reports_router

limiter = Limiter(key_func=get_remote_address)
configure_logging()

app = FastAPI(
    title="KumbuFlow API",
    version="0.2.0",
    description="ERP Lite para gestao e faturacao (Angola).",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_request_logging(app)
register_exception_handlers(app)

auth_service = AuthService()

@app.on_event("startup")
def create_default_admin_user() -> None:
    """Seed a default admin user for initial login."""
    try:
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                if auth_service.repo.user_exists(cursor, "Kidi", "kidi@example.com"):
                    return

                password_hash = auth_service.hash_password("Admin")
                admin_user = {
                    "username": "Kidi",
                    "email": "kidi@example.com",
                    "password_hash": password_hash,
                    "role": "ADMIN",
                    "is_active": True,
                }
                auth_service.repo.create(cursor, admin_user)
                logging.getLogger("kumbuflow.api").info("Created default admin user Kidi")
    except Exception as exc:
        logging.getLogger("kumbuflow.api").warning(
            "Could not create default admin user on startup: %s", exc
        )

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(inventory_router)
app.include_router(customers_router)
app.include_router(billing_router)
app.include_router(orders_router)
app.include_router(reports_router)
app.include_router(fiscal_router)

