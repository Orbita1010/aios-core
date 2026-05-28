"""Audit routes."""

from fastapi import APIRouter, Depends
from app.modules.audit.repository import AuditRepository
from app.modules.auth.dependencies import RoleChecker
from app.modules.auth.schemas import Role
from app.db.mysql import mysql_connection

router = APIRouter(prefix="/api/v1/admin/logs", tags=["admin"])
repo = AuditRepository()
admin_only = RoleChecker([Role.ADMIN])

@router.get("", dependencies=[Depends(admin_only)])
def get_logs() -> list[dict]:
    """Get all audit logs (ADMIN only)."""
    with mysql_connection() as connection:
        with connection.cursor(dictionary=True) as cursor:
            return repo.list_logs(cursor)
