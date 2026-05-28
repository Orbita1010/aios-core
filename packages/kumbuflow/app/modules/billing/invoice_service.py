from jinja2 import Environment, FileSystemLoader
# from weasyprint import HTML  # Requer dependências do sistema (Pango, GObject)
from typing import Dict, Any
import os

class InvoiceService:
    def __init__(self, templates_dir: str = "packages/kumbuflow/app/templates") -> None:
        self.templates_dir = templates_dir
        self.env = Environment(loader=FileSystemLoader(templates_dir))

    def generate_invoice_html(self, order_data: Dict[str, Any]) -> str:
        template = self.env.get_template("invoice.html")
        return template.render(order=order_data)

    def generate_invoice_pdf(self, order_data: Dict[str, Any], output_path: str) -> None:
        html_content = self.generate_invoice_html(order_data)
        # PDF generation requires WeasyPrint - currently disabled on Windows
        # HTML(string=html_content).write_pdf(output_path)
        raise NotImplementedError("PDF generation not available - WeasyPrint requires system dependencies")
