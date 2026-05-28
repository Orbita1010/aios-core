from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from app.db.mysql import mysql_connection

class AuditMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Captura apenas rotas sensíveis (POST/PUT/DELETE)
        if request.method in ["POST", "PUT", "DELETE"]:
            # Aqui simplificado: logging básico
            user = request.state.user if hasattr(request.state, "user") else None
            # Registrar no BD...
            pass
        
        response = await call_next(request)
        return response
