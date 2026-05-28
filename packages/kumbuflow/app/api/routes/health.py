"""Health endpoints."""

from fastapi import APIRouter

from app.db.mysql import ping_database

router = APIRouter(tags=["health"])


@router.get("/health")
def healthcheck() -> dict[str, str]:
    db_status = "up" if ping_database() else "down"
    app_status = "ok" if db_status == "up" else "degraded"
    return {"status": app_status, "database": db_status}
