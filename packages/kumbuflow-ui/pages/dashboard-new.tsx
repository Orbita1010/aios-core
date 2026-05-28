'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface DashboardStats {
  totalCustomers?: number;
  totalProducts?: number;
  totalOrders?: number;
  totalRevenue?: number;
  activeOrders?: number;
  lowStockProducts?: number;
}

const StatCard = ({ title, value, icon }: { title: string; value: string | number; icon: string }) => (
  <div className="bg-white rounded-lg shadow p-6 flex items-center gap-4">
    <div className="text-4xl">{icon}</div>
    <div>
      <p className="text-gray-500 text-sm">{title}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Load customers
      const customersResponse = (await ApiClient.getCustomers(1, 0)) as { total: number };
      // Load products
      const productsResponse = (await ApiClient.getProducts(1, 0)) as { total: number };
      // Load orders
      const ordersResponse = (await ApiClient.getOrders(1, 0)) as { total: number };
      // Load billing documents
      const docsResponse = (await ApiClient.getBillingDocuments(1, 0)) as {
        items: { total_amount?: number }[];
      };

      setStats({
        totalCustomers: customersResponse.total || 0,
        totalProducts: productsResponse.total || 0,
        totalOrders: ordersResponse.total || 0,
        totalRevenue: docsResponse.items
          ? docsResponse.items.reduce(
              (sum: number, doc: { total_amount?: number }) =>
                sum + (doc.total_amount || 0),
              0
            )
          : 0,
        activeOrders: 0,
        lowStockProducts: 0,
      });
    } catch (err) {
      setError('Falha ao carregar dados do dashboard');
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
        loadStats();
      };
      load();
    }
  }, [router, loadStats]);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Dashboard</h1>
          <p className="text-gray-600">Bem-vindo ao KumbuFlow ERP</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center p-8">
            <p className="text-gray-500">Carregando dados...</p>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total de Clientes"
                value={stats.totalCustomers || 0}
                icon="👥"
              />
              <StatCard
                title="Total de Produtos"
                value={stats.totalProducts || 0}
                icon="📦"
              />
              <StatCard
                title="Total de Pedidos"
                value={stats.totalOrders || 0}
                icon="🛒"
              />
              <StatCard
                title="Receita Total"
                value={`Kz ${(stats.totalRevenue || 0).toLocaleString('pt-AO', { minimumFractionDigits: 2 })}`}
                icon="💰"
              />
            </div>

            {/* Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push('/customers')}
                onKeyDown={(event) => event.key === 'Enter' && router.push('/customers')}
                className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <h2 className="text-2xl font-bold text-blue-800 mb-2">Clientes</h2>
                <p className="text-blue-600 mb-4">Gerenciar clientes e contatos</p>
                <span className="inline-flex items-center justify-center rounded-full bg-blue-600 text-white text-xs font-semibold px-3 py-2">
                  Acessar
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push('/products')}
                onKeyDown={(event) => event.key === 'Enter' && router.push('/products')}
                className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <h2 className="text-2xl font-bold text-green-800 mb-2">Produtos</h2>
                <p className="text-green-600 mb-4">Gerenciar inventário e produtos</p>
                <span className="inline-flex items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-semibold px-3 py-2">
                  Acessar
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push('/orders')}
                onKeyDown={(event) => event.key === 'Enter' && router.push('/orders')}
                className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <h2 className="text-2xl font-bold text-purple-800 mb-2">Pedidos</h2>
                <p className="text-purple-600 mb-4">Gerenciar vendas e pedidos</p>
                <span className="inline-flex items-center justify-center rounded-full bg-purple-600 text-white text-xs font-semibold px-3 py-2">
                  Acessar
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push('/billing')}
                onKeyDown={(event) => event.key === 'Enter' && router.push('/billing')}
                className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <h2 className="text-2xl font-bold text-orange-800 mb-2">Faturação</h2>
                <p className="text-orange-600 mb-4">Gerenciar faturas e documentos</p>
                <span className="inline-flex items-center justify-center rounded-full bg-orange-600 text-white text-xs font-semibold px-3 py-2">
                  Acessar
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push('/reports')}
                onKeyDown={(event) => event.key === 'Enter' && router.push('/reports')}
                className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <h2 className="text-2xl font-bold text-red-800 mb-2">Relatórios</h2>
                <p className="text-red-600 mb-4">Ver análises e relatórios</p>
                <span className="inline-flex items-center justify-center rounded-full bg-red-600 text-white text-xs font-semibold px-3 py-2">
                  Acessar
                </span>
              </div>

              <div
                onClick={() => {
                  ApiClient.logout();
                  router.push('/login');
                }}
                className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Sair</h2>
                <p className="text-gray-600 mb-4">Desconectar da conta</p>
                <Button variant="danger" size="sm">
                  Sair
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
