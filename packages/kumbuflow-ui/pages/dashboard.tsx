'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface DashboardMetrics {
  kpis: {
    total_customers: number;
    total_products: number;
    total_orders: number;
    total_revenue: number;
    active_orders: number;
  };
  monthly_revenue: Array<{ month: string; revenue: number; document_count: number }>;
  top_products: Array<{ product_name: string; sku: string; total_quantity: number; total_revenue: number }>;
  sales_by_category: Array<{ category: string; total_revenue: number; document_count: number }>;
  low_stock_products: Array<{ product_id: number; product_name: string; sku: string; current_stock: number }>;
}

export default function Dashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = (await ApiClient.getDashboardMetrics()) as DashboardMetrics;
      setMetrics(data);
    } catch {
      // Fallback: build from individual APIs if metrics endpoint fails
      try {
        const [customersRes, productsRes, ordersRes]: [
          { total: number },
          { total: number },
          { total: number }
        ] = await Promise.all([
          ApiClient.getCustomers(1, 0) as Promise<{ total: number }>,
          ApiClient.getProducts(1, 0) as Promise<{ total: number }>,
          ApiClient.getOrders(1, 0) as Promise<{ total: number }>,
        ]);
        setMetrics({
          kpis: {
            total_customers: customersRes.total || 0,
            total_products: productsRes.total || 0,
            total_orders: ordersRes.total || 0,
            total_revenue: 0,
            active_orders: 0,
          },
          monthly_revenue: [],
          top_products: [],
          sales_by_category: [],
          low_stock_products: [],
        });
      } catch {
        setError('Falha ao carregar dados do dashboard');
      }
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
        loadMetrics();
      };
      load();
    }
  }, [router, loadMetrics]);

  const formatKz = (value: number) =>
    `Kz ${(value || 0).toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const navCards = [
    { href: '/customers', icon: '👥', title: 'Clientes', desc: 'Gerenciar clientes e contatos', gradient: 'from-blue-500/10 to-blue-600/10', border: 'border-blue-200', text: 'text-blue-700' },
    { href: '/products', icon: '📦', title: 'Produtos', desc: 'Gerenciar inventário e produtos', gradient: 'from-emerald-500/10 to-emerald-600/10', border: 'border-emerald-200', text: 'text-emerald-700' },
    { href: '/orders', icon: '🛒', title: 'Pedidos', desc: 'Gerenciar vendas e pedidos', gradient: 'from-violet-500/10 to-violet-600/10', border: 'border-violet-200', text: 'text-violet-700' },
    { href: '/billing', icon: '📄', title: 'Faturação', desc: 'Gerenciar faturas e documentos', gradient: 'from-amber-500/10 to-amber-600/10', border: 'border-amber-200', text: 'text-amber-700' },
    { href: '/reports', icon: '📈', title: 'Relatórios', desc: 'Ver análises e relatórios', gradient: 'from-rose-500/10 to-rose-600/10', border: 'border-rose-200', text: 'text-rose-700' },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto animate-fade-in space-y-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dashboard Geral</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Estatísticas gerais e indicadores de desempenho do KumbuFlow ERP</p>
          </div>
          <Button variant="secondary" size="sm" onClick={loadMetrics} className="self-start sm:self-auto">
            <span>🔄</span> Atualizar Dados
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-700 text-sm font-semibold rounded-2xl flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col justify-center items-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="inline-block w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold text-slate-500">A carregar métricas do sistema...</p>
          </div>
        ) : metrics ? (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {[
                { label: 'Clientes', value: metrics.kpis.total_customers, icon: '👥', colorClass: 'bg-blue-500/10 text-blue-600' },
                { label: 'Produtos', value: metrics.kpis.total_products, icon: '📦', colorClass: 'bg-emerald-500/10 text-emerald-600' },
                { label: 'Pedidos', value: metrics.kpis.total_orders, icon: '🛒', colorClass: 'bg-violet-500/10 text-violet-600' },
                { label: 'Pedidos Ativos', value: metrics.kpis.active_orders, icon: '⚡', colorClass: 'bg-orange-500/10 text-orange-600' },
                { label: 'Receita Total', value: formatKz(metrics.kpis.total_revenue), icon: '💰', colorClass: 'bg-amber-500/10 text-amber-600', isLarge: true },
              ].map((kpi, i) => (
                <div key={i} className="kf-stat flex items-center justify-between p-5" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="space-y-1 overflow-hidden">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{kpi.label}</p>
                    <p className={`font-black text-slate-900 tracking-tight ${kpi.isLarge ? 'text-lg sm:text-xl truncate' : 'text-2xl'}`}>{kpi.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${kpi.colorClass}`}>
                    {kpi.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Monthly Revenue & Top Products Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Revenue Card */}
              <div className="kf-card p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight mb-6">Receita Mensal</h2>
                  {metrics.monthly_revenue.length > 0 ? (
                    <div className="space-y-4">
                      {metrics.monthly_revenue.slice(-6).map((item) => {
                        const maxRev = Math.max(...metrics.monthly_revenue.map((r) => r.revenue));
                        const pct = maxRev > 0 ? (item.revenue / maxRev) * 100 : 0;
                        return (
                          <div key={item.month} className="flex items-center gap-4">
                            <span className="text-xs font-bold text-slate-400 w-12 flex-shrink-0 uppercase">{item.month}</span>
                            <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-700 ease-out"
                                style={{ width: `${Math.max(pct, 4)}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-700 w-28 text-right">
                              {formatKz(item.revenue)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <span className="text-2xl mb-2">📊</span>
                      <p className="text-xs font-semibold text-slate-400">Sem histórico de receita faturada</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Top Products Table */}
              <div className="kf-card p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight mb-6">Top Produtos Faturados</h2>
                  {metrics.top_products.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="kf-table">
                        <thead>
                          <tr>
                            <th>Produto</th>
                            <th>Quantidade</th>
                            <th>Faturação</th>
                          </tr>
                        </thead>
                        <tbody>
                          {metrics.top_products.slice(0, 5).map((p, i) => (
                            <tr key={i} className="group/row">
                              <td className="font-semibold text-slate-800">{p.product_name}</td>
                              <td className="text-slate-500">{p.total_quantity} un</td>
                              <td className="font-bold text-slate-900">{formatKz(p.total_revenue)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <span className="text-2xl mb-2">📦</span>
                      <p className="text-xs font-semibold text-slate-400">Nenhum produto faturado no período</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Low Stock Alerts */}
            {metrics.low_stock_products.length > 0 && (
              <div className="kf-card p-6 border-l-4 border-l-amber-500/80 bg-amber-500/[0.02]">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">⚠️</span>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Alertas Críticos de Stock</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {metrics.low_stock_products.slice(0, 8).map((p) => (
                    <div key={p.product_id} className="flex items-center gap-3 p-3.5 bg-white border border-slate-100 rounded-xl shadow-[0_2px_8px_rgba(15,23,42,0.02)]">
                      <span className={`kf-badge ${p.current_stock <= 0 ? 'kf-badge-danger' : 'kf-badge-warning'}`}>
                        {p.current_stock}
                      </span>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-slate-850 truncate">{p.product_name}</p>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase mt-0.5 tracking-wider">{p.sku}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Action Navigation Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {navCards.map((card) => (
                <div
                  key={card.href}
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(card.href)}
                  onKeyDown={(event) => event.key === 'Enter' && router.push(card.href)}
                  className="group block bg-white hover:border-amber-500/30 border border-slate-200/60 rounded-2xl p-5.5 shadow-[0_4px_16px_rgba(15,23,42,0.02)] hover:shadow-[0_12px_24px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 h-full flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <span className="text-3xl mb-4.5 block group-hover:scale-110 transition-transform duration-300 self-start">{card.icon}</span>
                    <h3 className="text-sm font-bold text-slate-900 mb-1">{card.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-end text-[10px] font-bold text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    Entrar <span>→</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </Layout>
  );
}
