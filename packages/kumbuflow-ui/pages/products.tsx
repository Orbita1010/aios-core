'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button, Form, FormField, Table } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface Product {
  id: number;
  sku: string;
  name: string;
  description?: string;
  category_id?: number;
  unit_price: number;
  quantity_in_stock: number;
  is_active: boolean;
  created_at: string;
}

interface PaginatedResponse {
  items: Product[];
  total: number;
  page: number;
  total_pages: number;
  has_next: boolean;
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    unit_price: '',
    quantity_in_stock: '',
  });

  const limit = 10;

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const offset = (currentPage - 1) * limit;
      const response = await ApiClient.getProducts<Product>(limit, offset);
      setProducts(response.items);
      setTotalPages(response.total_pages);
    } catch (err) {
      setError('Falha ao carregar produtos');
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
        loadProducts();
      };
      load();
    }
  }, [currentPage, router, loadProducts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const data = {
        ...formData,
        unit_price: parseFloat(formData.unit_price),
        quantity_in_stock: parseInt(formData.quantity_in_stock),
      };
      if (editingId) {
        await ApiClient.updateProduct(editingId, data);
      } else {
        await ApiClient.createProduct(data);
      }
      setFormData({
        sku: '',
        name: '',
        description: '',
        unit_price: '',
        quantity_in_stock: '',
      });
      setEditingId(null);
      setShowForm(false);
      loadProducts();
    } catch (err) {
      setError('Falha ao salvar produto');
      console.error(err);
    }
  };

  const handleEdit = (product: Product) => {
    setFormData({
      sku: product.sku,
      name: product.name,
      description: product.description || '',
      unit_price: product.unit_price.toString(),
      quantity_in_stock: product.quantity_in_stock.toString(),
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({
      sku: '',
      name: '',
      description: '',
      unit_price: '',
      quantity_in_stock: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Produtos e Stock</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Gerencie o inventário de artigos, códigos SKU, preços de venda e quantidades</p>
          </div>
          <Button
            variant={showForm ? 'secondary' : 'primary'}
            onClick={() => setShowForm(!showForm)}
            size="sm"
            className="self-start sm:self-auto"
          >
            {showForm ? 'Fechar Formulário' : 'Novo Produto'}
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-700 text-sm font-semibold rounded-2xl flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {showForm && (
          <div className="p-6 bg-white border border-slate-200/50 rounded-2xl shadow-[0_12px_30px_rgba(15,23,42,0.03)] animate-fade-in">
            <h2 className="text-base font-extrabold text-slate-950 mb-5 tracking-tight">
              {editingId ? '📝 Editar Ficha de Artigo' : '📦 Registar Novo Produto no Catálogo'}
            </h2>
            <Form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                <FormField
                  label="Código SKU Único"
                  name="sku"
                  placeholder="ex: ART-001"
                  value={formData.sku}
                  onChange={(value) => setFormData({ ...formData, sku: value })}
                  required
                />
                <FormField
                  label="Nome do Artigo"
                  name="name"
                  placeholder="ex: Cimento 50kg / Resma A4"
                  value={formData.name}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                  required
                />
                <FormField
                  label="Descrição Detalhada"
                  name="description"
                  placeholder="ex: Cimento Portland tipo II 32.5N"
                  value={formData.description}
                  onChange={(value) => setFormData({ ...formData, description: value })}
                />
                <FormField
                  label="Preço de Venda (Kz)"
                  name="unit_price"
                  type="number"
                  placeholder="0.00"
                  value={formData.unit_price}
                  onChange={(value) => setFormData({ ...formData, unit_price: value })}
                  required
                />
                <FormField
                  label="Quantidade Inicial em Stock"
                  name="quantity_in_stock"
                  type="number"
                  placeholder="0"
                  value={formData.quantity_in_stock}
                  onChange={(value) => setFormData({ ...formData, quantity_in_stock: value })}
                  required
                  disabled={!!editingId} // Bloquear no update se preferir usar movimentos
                />
              </div>
              <div className="flex gap-2.5 mt-5 border-t border-slate-100 pt-5">
                <Button type="submit" variant="success" size="sm">
                  {editingId ? 'Gravar Alterações' : 'Adicionar Artigo'}
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={handleCancel}>
                  Descartar
                </Button>
              </div>
            </Form>
          </div>
        )}

        {/* Products Table Card */}
        <div className="kf-card p-1.5 bg-white">
          <Table
            columns={[
              { key: 'id' as const, label: 'ID' },
              { key: 'sku' as const, label: 'SKU / Código', render: (v) => <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">{v}</span> },
              { key: 'name' as const, label: 'Nome do Produto', render: (v) => <span className="font-bold text-slate-800">{v}</span> },
              { key: 'unit_price' as const, label: 'Preço de Venda', render: (v: number) => <span className="font-bold text-slate-900">Kz {v.toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span> },
              { 
                key: 'quantity_in_stock' as const, 
                label: 'Stock Atual', 
                render: (v: number) => {
                  const isCritical = v <= 5;
                  const isOutOfStock = v <= 0;
                  return (
                    <span className={`kf-badge ${isOutOfStock ? 'kf-badge-danger' : isCritical ? 'kf-badge-warning' : 'kf-badge-success'}`}>
                      {v} un
                    </span>
                  );
                } 
              },
            ]}
            data={products}
            rowKey="id"
            loading={loading}
            actions={(product) => (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleEdit(product)}
                className="py-1 px-3 text-[11px]"
              >
                ✏️ Editar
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
    </Layout>
  );
}
