"""Reports routes."""

from fastapi import APIRouter, Query

from app.modules.reports.service import ReportsService

router = APIRouter(prefix="/api/v1/reports", tags=["reports"])
service = ReportsService()


@router.get("/sales")
def get_sales_report(
    start_date: str = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: str = Query(..., description="End date (YYYY-MM-DD)"),
):
    """Get sales report for a date range."""
    return service.get_sales_report(start_date, end_date)


@router.get("/dashboard/summary")
def get_dashboard_summary():
    """Get daily dashboard summary (sales, expenses, net profit)."""
    return service.get_dashboard_summary()


@router.get("/dashboard/metrics")
def get_dashboard_metrics():
    """Get comprehensive dashboard metrics (KPIs, charts data, trends)."""
    return service.get_dashboard_metrics()


@router.get("/ping")
def ping():
    """Module health check."""
    return {"module": "reports", "status": "ok"}
