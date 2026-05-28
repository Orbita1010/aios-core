'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button, Form, FormField, Table } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
}

interface PaginatedResponse {
  items: Customer[];
  total: number;
  page: number;
  total_pages: number;
  has_next: boolean;
}

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  const limit = 10;

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const offset = (currentPage - 1) * limit;
      const response = await ApiClient.getCustomers<Customer>(limit, offset);
      setCustomers(response.items);
      setTotalPages(response.total_pages);
    } catch (err) {
      setError('Falha ao carregar clientes');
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
        loadCustomers();
      };
      load();
    }
  }, [currentPage, router, loadCustomers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await ApiClient.updateCustomer(editingId, formData);
      } else {
        await ApiClient.createCustomer(formData);
      }
      setFormData({ name: '', email: '', phone: '', address: '' });
      setEditingId(null);
      setShowForm(false);
      loadCustomers();
    } catch (err) {
      setError('Falha ao salvar cliente');
      console.error(err);
    }
  };

  const handleEdit = (customer: Customer) => {
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '',
      address: customer.address || '',
    });
    setEditingId(customer.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({ name: '', email: '', phone: '', address: '' });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Clientes</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Gerencie os perfis de clientes, dados fiscais e contactos</p>
          </div>
          <Button
            variant={showForm ? 'secondary' : 'primary'}
            onClick={() => setShowForm(!showForm)}
            size="sm"
            className="self-start sm:self-auto"
          >
            {showForm ? 'Fechar Formulário' : 'Novo Cliente'}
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
              {editingId ? '📝 Editar Ficha de Cliente' : '👥 Registar Novo Cliente'}
            </h2>
            <Form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                <FormField
                  label="Nome Completo / Empresa"
                  name="name"
                  placeholder="ex: João Silva / Angola Telecom"
                  value={formData.name}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                  required
                />
                <FormField
                  label="Endereço de E-mail"
                  name="email"
                  type="email"
                  placeholder="ex: cliente@email.com"
                  value={formData.email}
                  onChange={(value) => setFormData({ ...formData, email: value })}
                  required
                />
                <FormField
                  label="Contacto Telefónico"
                  name="phone"
                  placeholder="ex: 923 000 000"
                  value={formData.phone}
                  onChange={(value) => setFormData({ ...formData, phone: value })}
                />
                <FormField
                  label="Morada Completa"
                  name="address"
                  placeholder="ex: Luanda, Talatona, Rua 3"
                  value={formData.address}
                  onChange={(value) => setFormData({ ...formData, address: value })}
                />
              </div>
              <div className="flex gap-2.5 mt-5 border-t border-slate-100 pt-5">
                <Button type="submit" variant="success" size="sm">
                  {editingId ? 'Gravar Alterações' : 'Criar Cliente'}
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={handleCancel}>
                  Descartar
                </Button>
              </div>
            </Form>
          </div>
        )}

        {/* Clients Table Card */}
        <div className="kf-card p-1.5 bg-white">
          <Table
            columns={[
              { key: 'id' as const, label: 'ID' },
              { key: 'name' as const, label: 'Nome / Razão Social', render: (v) => <span className="font-bold text-slate-800">{v}</span> },
              { key: 'email' as const, label: 'E-mail', render: (v) => <span className="text-slate-500 font-medium">{v}</span> },
              { key: 'phone' as const, label: 'Telefone', render: (v) => <span className="text-slate-500">{v || '-'}</span> },
              { key: 'address' as const, label: 'Endereço', render: (v) => <span className="text-slate-400 truncate max-w-xs block">{v || '-'}</span> },
            ]}
            data={customers}
            rowKey="id"
            loading={loading}
            actions={(customer) => (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleEdit(customer)}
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
