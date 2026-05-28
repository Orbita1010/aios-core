'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button, FormField } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface ReportData {
  totalCustomers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  topProducts: Array<{ name: string; quantity: number; revenue: number }>;
  ordersByStatus: Record<string, number>;
  revenueByMonth: Array<{ month: string; revenue: number }>;
}

// StatBox component for KPI display
const StatBox = ({ label, value }: { label: string; value: string | number }) => (
  <div className="kf-stat text-center">
    <p className="text-gray-600 text-sm mb-2">{label}</p>
    <p className="text-3xl font-bold text-gray-800">{value}</p>
  </div>
);

export default function ReportsPage() {
  const router = useRouter();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [reportType, setReportType] = useState('overview');

  const generateMonthlyRevenue = (documents: { total_amount?: number; issued_at: string }[]): Array<{ month: string; revenue: number }> => {
    const months: Record<string, number> = {};

    documents.forEach((doc) => {
      const date = new Date(doc.issued_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!months[monthKey]) {
        months[monthKey] = 0;
      }
      months[monthKey] += doc.total_amount || 0;
    });

    return Object.entries(months)
      .map(([month, revenue]) => ({
        month,
        revenue,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  };

  const loadReportData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Load all data to build reports
      const [customers, products, orders, documents]: [
        { total: number; items: unknown[] },
        { total: number; items: { name: string; quantity_in_stock: number; unit_price: number }[] },
        { total: number; items: { status: string }[] },
        { items: { total_amount?: number; issued_at: string }[] }
      ] = await Promise.all([
        ApiClient.getCustomers(1000, 0) as Promise<{ total: number; items: unknown[] }>,
        ApiClient.getProducts(1000, 0) as Promise<{ total: number; items: { name: string; quantity_in_stock: number; unit_price: number }[] }>,
        ApiClient.getOrders(1000, 0) as Promise<{ total: number; items: { status: string }[] }>,
        ApiClient.getBillingDocuments(1000, 0) as Promise<{ items: { total_amount?: number; issued_at: string }[] }>,
      ]);

      // Calculate metrics
      const totalRevenue = documents.items.reduce(
        (sum: number, doc: { total_amount?: number }) => sum + (doc.total_amount || 0),
        0
      );

      const reportData: ReportData = {
        totalCustomers: customers.total || 0,
        totalProducts: products.total || 0,
        totalOrders: orders.total || 0,
        totalRevenue,
        averageOrderValue: orders.total > 0 ? totalRevenue / orders.total : 0,
        topProducts: products.items
          .sort((a, b) => (b.quantity_in_stock || 0) - (a.quantity_in_stock || 0))
          .slice(0, 5)
          .map((p) => ({
            name: p.name,
            quantity: p.quantity_in_stock,
            revenue: (p.unit_price * p.quantity_in_stock) || 0,
          })),
        ordersByStatus: {
          PENDING: orders.items.filter((o) => o.status === 'PENDING').length,
          PROCESSING: orders.items.filter((o) => o.status === 'PROCESSING').length,
          SHIPPED: orders.items.filter((o) => o.status === 'SHIPPED').length,
          DELIVERED: orders.items.filter((o) => o.status === 'DELIVERED').length,
          CANCELLED: orders.items.filter((o) => o.status === 'CANCELLED').length,
        },
        revenueByMonth: generateMonthlyRevenue(documents.items),
      };

      setData(reportData);
    } catch (err) {
      setError('Falha ao carregar dados de relatórios');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ApiClient.getToken()) {
      router.push('/login');
    } else {
      const load = async () => {
        await Promise.resolve();
        loadReportData();
      };
      load();
    }
  }, [router, loadReportData]);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Relatórios Analíticos</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Consulte métricas gerais de faturação, desempenho de inventário e ticket médio</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const element = document.createElement('a');
                element.setAttribute(
                  'href',
                  'data:text/plain;charset=utf-8,' +
                    encodeURIComponent(JSON.stringify(data, null, 2))
                );
                element.setAttribute('download', 'relatorio_kumbuflow.json');
                element.style.display = 'none';
                document.body.appendChild(element);
                element.click();
                document.body.removeChild(element);
              }}
              className="py-1.5 px-3 text-xs"
            >
              📥 Exportar JSON
            </Button>
            <Button variant="primary" size="sm" onClick={() => window.print()} className="py-1.5 px-3 text-xs">
              🖨️ Imprimir
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-700 text-sm font-semibold rounded-2xl flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Filtros */}
        <div className="kf-card p-6 bg-white space-y-5">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Parâmetros de Pesquisa</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-1">
            <FormField
              label="Tipo de Análise"
              name="reportType"
              value={reportType}
              onChange={setReportType}
            />
            <FormField
              label="Data Inicial (De)"
              name="dateFrom"
              type="date"
              value={dateFrom}
              onChange={setDateFrom}
            />
            <FormField
              label="Data Final (Até)"
              name="dateTo"
              type="date"
              value={dateTo}
              onChange={setDateTo}
            />
          </div>
          <div className="flex gap-2.5 pt-4 border-t border-slate-100">
            <Button variant="primary" size="sm" onClick={loadReportData}>
              Filtrar
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
                setReportType('overview');
              }}
            >
              Limpar Filtros
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 bg-white rounded-3xl border border-slate-100">
            <div className="inline-block w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold text-slate-500">A gerar relatórios avançados...</p>
          </div>
        ) : data ? (
          <>
            {/* KPIs Principais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              <StatBox label="Total Clientes" value={data.totalCustomers} />
              <StatBox label="Total Produtos" value={data.totalProducts} />
              <StatBox label="Total Pedidos" value={data.totalOrders} />
              <StatBox
                label="Receita Total"
                value={`Kz ${data.totalRevenue.toLocaleString('pt-AO', { maximumFractionDigits: 0 })}`}
              />
              <StatBox
                label="Ticket Médio"
                value={`Kz ${data.averageOrderValue.toLocaleString('pt-AO', { maximumFractionDigits: 0 })}`}
              />
            </div>

            {/* Status dos Pedidos & Receita por Mês */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Status dos Pedidos */}
              <div className="kf-card p-6 bg-white flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight mb-5">Estado dos Pedidos</h2>
                  <div className="space-y-4">
                    {Object.entries(data.ordersByStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between items-center py-1 border-b border-slate-50 last:border-0">
                        <span className="text-xs font-bold text-slate-450 uppercase tracking-wider">{status}</span>
                        <span className="text-base font-extrabold text-slate-800 bg-slate-50 px-3 py-1 rounded-lg">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Receita por Mês */}
              <div className="kf-card p-6 bg-white flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight mb-5">Receita por Mês</h2>
                  {data.revenueByMonth.length > 0 ? (
                    <div className="space-y-4">
                      {data.revenueByMonth.map((item) => (
                        <div key={item.month} className="flex items-center gap-4">
                          <span className="text-xs font-bold text-slate-400 w-12 flex-shrink-0 uppercase">{item.month}</span>
                          <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-700 ease-out"
                              style={{
                                width: `${Math.max(
                                  (item.revenue / Math.max(...data.revenueByMonth.map((x) => x.revenue))) * 100,
                                  5
                                )}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700 w-28 text-right">
                            Kz {item.revenue.toLocaleString('pt-AO', { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <span className="text-2xl mb-2">📊</span>
                      <p className="text-xs font-semibold text-slate-400">Sem dados mensais disponíveis</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Top Produtos */}
            <div className="kf-card p-6 bg-white">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight mb-5">Top 5 Produtos por Estoque Faturável</h2>
              <div className="overflow-x-auto">
                <table className="kf-table">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Quantidade Disponível</th>
                      <th>Valor de Estoque Potencial</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topProducts.map((p, idx) => (
                      <tr key={idx} className="group/row">
                        <td className="font-semibold text-slate-800">{p.name}</td>
                        <td className="text-slate-500">{p.quantity} un</td>
                        <td className="font-bold text-slate-900">
                          Kz {p.revenue.toLocaleString('pt-AO', { maximumFractionDigits: 0 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </Layout>
  );
}
