'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button, Table, Modal } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price_at_sale: number;
}

interface Order {
  id: number;
  customer_id: number;
  total_amount: number;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'PAID' | 'CANCELLED';
  notes?: string;
  items: OrderItem[];
  created_at: string;
}

interface PaginatedResponse {
  items: Order[];
  total: number;
  page: number;
  total_pages: number;
  has_next: boolean;
}

const statusColors: Record<string, string> = {
  PENDING: 'kf-badge kf-badge-warning',
  PROCESSING: 'kf-badge kf-badge-info',
  SHIPPED: 'kf-badge kf-badge-neutral',
  DELIVERED: 'kf-badge kf-badge-success',
  PAID: 'kf-badge kf-badge-success',
  CANCELLED: 'kf-badge kf-badge-danger',
};

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  PROCESSING: 'Processando',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  PAID: 'Pago',
  CANCELLED: 'Cancelado',
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const limit = 10;

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const offset = (currentPage - 1) * limit;
      const response = await ApiClient.getOrders<Order>(limit, offset);
      setOrders(response.items);
      setTotalPages(response.total_pages);
    } catch (err) {
      setError('Falha ao carregar pedidos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!ApiClient.getToken()) {
      router.push('/login');
    } else {
      const load = async () => {
        await Promise.resolve();
        loadOrders();
      };
      load();
    }
  }, [currentPage, router, loadOrders]);

  const handleViewDetails = async (order: Order) => {
    try {
      const fullOrder = await ApiClient.getOrder(order.id);
      setSelectedOrder(fullOrder);
    } catch {
      setError('Falha ao carregar detalhes do pedido');
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await ApiClient.updateOrder(orderId, { status: newStatus });
      loadOrders();
      setSelectedOrder(null);
    } catch {
      setError('Falha ao atualizar status');
    }
  };

  const handleDeleteClick = (orderId: number) => {
    setDeletingId(orderId);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    try {
      await ApiClient.deleteOrder(deletingId);
      setShowDeleteModal(false);
      setDeletingId(null);
      loadOrders();
    } catch {
      setError('Falha ao deletar pedido');
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pedidos de Venda</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Gerencie os pedidos dos clientes, estados de processamento e faturamento</p>
          </div>
          <Button
            variant={showForm ? 'secondary' : 'primary'}
            onClick={() => {
              setShowForm(!showForm);
            }}
            size="sm"
            className="self-start sm:self-auto"
          >
            {showForm ? 'Fechar Formulário' : 'Novo Pedido'}
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-700 text-sm font-semibold rounded-2xl flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Detalhes do Pedido (Gaveta De Destaque) */}
        {selectedOrder && (
          <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl animate-fade-in space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-1 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 tracking-wider uppercase">
                  Ficha do Pedido
                </span>
                <h2 className="text-lg font-black tracking-tight mt-2.5">
                  Pedido ID: #{selectedOrder.id}
                </h2>
                <p className="text-xs text-slate-400 mt-1">ID Cliente Associado: <span className="font-bold text-slate-350">{selectedOrder.customer_id}</span></p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(null)} className="bg-slate-850 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white py-1 px-3 text-xs">
                Fechar Ficha
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Valor do Pedido</p>
                <p className="text-xl font-extrabold text-amber-450 mt-1">
                  Kz {selectedOrder.total_amount.toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 col-span-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Notas Adicionais</p>
                <p className="text-xs text-slate-300 mt-1 italic">
                  {selectedOrder.notes || 'Sem observações anexadas a este pedido.'}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">Artigos Encomendados</h3>
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 divide-y divide-slate-850 max-h-44 overflow-y-auto">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="text-xs py-2 flex justify-between items-center first:pt-0 last:pb-0">
                    <span className="font-semibold text-slate-300">Produto ID #{item.product_id}</span>
                    <span className="text-slate-400">
                      {item.quantity}x @ <span className="text-slate-200">Kz {item.price_at_sale.toLocaleString('pt-AO')}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-450 uppercase tracking-wider">Atualizar Estado:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                  className="bg-slate-850 border border-slate-700 text-slate-200 rounded-lg text-xs font-bold py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                >
                  <option value="PENDING">Pendente</option>
                  <option value="PROCESSING">Processando</option>
                  <option value="SHIPPED">Enviado</option>
                  <option value="DELIVERED">Entregue</option>
                  <option value="PAID">Pago</option>
                  <option value="CANCELLED">Cancelado</option>
                </select>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDeleteClick(selectedOrder.id)}
                className="py-1.5 px-4 text-xs font-bold"
              >
                🗑️ Cancelar / Eliminar
              </Button>
            </div>
          </div>
        )}

        {/* Orders Table Card */}
        <div className="kf-card p-1.5 bg-white">
          <Table
            columns={[
              { key: 'id' as const, label: 'ID' },
              { key: 'customer_id' as const, label: 'Cliente ID', render: (v) => <span className="font-bold text-slate-700"># {v}</span> },
              {
                key: 'status' as const,
                label: 'Status',
                render: (value: string) => (
                  <span className={statusColors[value] || 'kf-badge kf-badge-neutral'}>
                    {statusLabels[value] || value}
                  </span>
                ),
              },
              {
                key: 'total_amount' as const,
                label: 'Total Geral',
                render: (v: number) => <span className="font-bold text-slate-900">Kz {v.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}</span>,
              },
              {
                key: 'created_at' as const,
                label: 'Data de Abertura',
                render: (v: string) => <span className="text-slate-400 font-medium">{new Date(v).toLocaleDateString('pt-AO')}</span>,
              },
            ]}
            data={orders}
            rowKey="id"
            loading={loading}
            onRowClick={handleViewDetails}
            actions={(order) => (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleViewDetails(order)}
                className="py-1 px-3 text-[11px]"
              >
                👁️ Ver Detalhes
              </Button>
            )}
          />
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between mt-4 px-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Página {currentPage} de {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="py-1.5 px-3 text-xs"
            >
              ← Anterior
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="py-1.5 px-3 text-xs"
            >
              Seguinte →
            </Button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showDeleteModal}
        title="Cancelar ou Eliminar Pedido"
        message="Tem a certeza que pretende eliminar permanentemente este pedido de venda? Esta ação reverterá quaisquer alocações de stock e não poderá ser desfeita."
        confirmText="Confirmar Eliminação"
        cancelText="Descartar"
        isDangerous={true}
        isLoading={false}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setShowDeleteModal(false);
          setDeletingId(null);
        }}
      />
    </Layout>
  );
}
