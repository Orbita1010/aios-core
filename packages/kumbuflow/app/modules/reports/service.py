"""Reports service layer."""

from mysql.connector.cursor import MySQLCursorDict
from app.db.mysql import mysql_connection


class ReportsService:
    def get_sales_report(self, start_date: str, end_date: str) -> list[dict]:
        """Aggregate sales report."""
        query = """
            SELECT DATE(issued_at) as date, SUM(total_amount) as total_sales
            FROM billing_documents
            WHERE issued_at BETWEEN %s AND %s
              AND status != 'CANCELLED'
            GROUP BY DATE(issued_at)
            ORDER BY date ASC
        """
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                cursor.execute(query, (start_date, end_date))
                return cursor.fetchall()

    def get_dashboard_summary(self) -> dict:
        """Get summary metrics for dashboard."""
        query = """
            SELECT 
                (SELECT COALESCE(SUM(total_amount), 0) FROM billing_documents WHERE DATE(issued_at) = CURDATE() AND status != 'CANCELLED') as daily_sales,
                (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE expense_date = CURDATE()) as daily_expenses
        """
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                cursor.execute(query)
                res = cursor.fetchone()
                daily_sales = float(res.get("daily_sales") or 0)
                daily_expenses = float(res.get("daily_expenses") or 0)
                return {
                    "daily_sales": daily_sales,
                    "daily_expenses": daily_expenses,
                    "net_profit": daily_sales - daily_expenses,
                }

    def get_dashboard_metrics(self) -> dict:
        """Get comprehensive metrics for advanced dashboards."""
        with mysql_connection() as connection:
            with connection.cursor(dictionary=True) as cursor:
                # Monthly revenue (last 12 months)
                cursor.execute("""
                    SELECT 
                        DATE_FORMAT(issued_at, '%%Y-%%m') as month,
                        SUM(total_amount) as revenue,
                        COUNT(*) as document_count
                    FROM billing_documents
                    WHERE issued_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
                      AND status != 'CANCELLED'
                    GROUP BY DATE_FORMAT(issued_at, '%%Y-%%m')
                    ORDER BY month ASC
                """)
                monthly_revenue = cursor.fetchall()

                # Top 10 products by revenue
                cursor.execute("""
                    SELECT 
                        p.name as product_name,
                        p.sku,
                        SUM(di.quantity) as total_quantity,
                        SUM(di.line_total) as total_revenue
                    FROM billing_document_items di
                    JOIN products p ON p.id = di.product_id
                    JOIN billing_documents d ON d.id = di.document_id
                    WHERE d.status != 'CANCELLED'
                    GROUP BY p.id, p.name, p.sku
                    ORDER BY total_revenue DESC
                    LIMIT 10
                """)
                top_products = cursor.fetchall()

                # Sales by category
                cursor.execute("""
                    SELECT 
                        COALESCE(c.name, 'Sem Categoria') as category,
                        SUM(di.line_total) as total_revenue,
                        COUNT(DISTINCT d.id) as document_count
                    FROM billing_document_items di
                    JOIN billing_documents d ON d.id = di.document_id
                    LEFT JOIN products p ON p.id = di.product_id
                    LEFT JOIN categories c ON c.id = p.category_id
                    WHERE d.status != 'CANCELLED'
                    GROUP BY c.id, c.name
                    ORDER BY total_revenue DESC
                """)
                sales_by_category = cursor.fetchall()

                # Inventory stock levels (products with low stock)
                cursor.execute("""
                    SELECT 
                        p.id as product_id,
                        p.name as product_name,
                        p.sku,
                        COALESCE(SUM(CASE 
                            WHEN sm.movement_type = 'IN' THEN sm.quantity
                            WHEN sm.movement_type = 'OUT' THEN -sm.quantity
                            WHEN sm.movement_type = 'ADJUST' THEN sm.quantity
                            ELSE 0 END), 0) as current_stock
                    FROM products p
                    LEFT JOIN stock_movements sm ON sm.product_id = p.id
                    WHERE p.is_active = 1
                    GROUP BY p.id, p.name, p.sku
                    HAVING current_stock <= 10
                    ORDER BY current_stock ASC
                    LIMIT 20
                """)
                low_stock = cursor.fetchall()

                # Overall KPIs
                cursor.execute("""
                    SELECT 
                        (SELECT COUNT(*) FROM customers WHERE is_active = 1) as total_customers,
                        (SELECT COUNT(*) FROM products WHERE is_active = 1) as total_products,
                        (SELECT COUNT(*) FROM orders WHERE status NOT IN ('CANCELLED')) as total_orders,
                        (SELECT COALESCE(SUM(total_amount), 0) FROM billing_documents WHERE status != 'CANCELLED') as total_revenue,
                        (SELECT COUNT(*) FROM orders WHERE status IN ('PENDING', 'PROCESSING')) as active_orders
                """)
                kpis = cursor.fetchone()

                return {
                    "kpis": kpis,
                    "monthly_revenue": monthly_revenue,
                    "top_products": top_products,
                    "sales_by_category": sales_by_category,
                    "low_stock_products": low_stock,
                }
