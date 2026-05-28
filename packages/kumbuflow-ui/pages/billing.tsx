'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout, Button, Table, Modal } from '@/components';
import { ApiClient } from '@/lib/api-client';

interface BillingItem {
  id: number;
  product_id?: number;
  item_description: string;
  quantity: number;
  unit_price: number;
  tax_percent: number;
  line_subtotal: number;
  line_tax: number;
  line_total: number;
}

interface BillingDocument {
  id: number;
  document_type: 'PROFORMA' | 'FS';
  document_number: string;
  customer_id: number;
  status: 'DRAFT' | 'ISSUED' | 'CANCELLED';
  issued_at: string;
  due_at?: string;
  currency_code: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  items: BillingItem[];
}

interface PaginatedResponse {
  items: BillingDocument[];
  total: number;
  page: number;
  total_pages: number;
  has_next: boolean;
}

const statusLabels: Record<string, string> = {
  DRAFT: 'Rascunho',
  ISSUED: 'Emitido',
  CANCELLED: 'Cancelado',
};

export default function BillingPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<BillingDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState<BillingDocument | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const limit = 10;

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const offset = (currentPage - 1) * limit;
      const response = await ApiClient.getBillingDocuments<BillingDocument>(limit, offset);
      setDocuments(response.items);
      setTotalPages(response.total_pages);
    } catch (err) {
      setError('Falha ao carregar documentos');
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
        loadDocuments();
      };
      load();
    }
  }, [currentPage, router, loadDocuments]);

  const handleViewDetails = async (doc: BillingDocument) => {
    try {
      const fullDoc = (await ApiClient.getBillingDocument(doc.id)) as BillingDocument;
      setSelectedDoc(fullDoc);
    } catch {
      setError('Falha ao carregar detalhes do documento');
    }
  };

  const handleDownloadPDF = async (docId: number) => {
    setDownloadingId(docId);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const token = ApiClient.getToken();
      const response = await fetch(
        `${apiUrl}/api/v1/billing/documents/${docId}/invoice.pdf`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to download PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice_${docId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Falha ao baixar PDF');
      console.error(err);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteClick = (docId: number) => {
    setDeletingId(docId);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    try {
      await ApiClient.deleteBillingDocument(deletingId);
      setShowDeleteModal(false);
      setDeletingId(null);
      setSelectedDoc(null);
      loadDocuments();
    } catch {
      setError('Falha ao deletar documento');
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Faturação</h1>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Gerencie os documentos comerciais emitidos, faturas simplificadas e pró-formas</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => router.push('/billing/create')} className="self-start sm:self-auto">
            ➕ Novo Documento
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-700 text-sm font-semibold rounded-2xl flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Detalhes do Documento (Visualizador Premium) */}
        {selectedDoc && (
          <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl animate-fade-in space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-1 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 tracking-wider uppercase">
                  Fatura Simplificada / Pró-forma
                </span>
                <h2 className="text-lg font-black tracking-tight mt-2.5">
                  Documento: #{selectedDoc.document_number}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Emitido para Cliente ID: <span className="font-bold text-slate-300">#{selectedDoc.customer_id}</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Data de Emissão: {new Date(selectedDoc.issued_at).toLocaleDateString('pt-AO')}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setSelectedDoc(null)} className="bg-slate-850 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white py-1 px-3 text-xs">
                Fechar
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Subtotal</p>
                <p className="text-base font-bold text-slate-300 mt-1">
                  Kz {selectedDoc.subtotal.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total de Imposto</p>
                <p className="text-base font-bold text-slate-300 mt-1">
                  Kz {selectedDoc.tax_amount.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-semibold">Valor Líquido</p>
                <p className="text-lg font-extrabold text-green-400 mt-1">
                  Kz {selectedDoc.total_amount.toLocaleString('pt-AO', { minimumFractionDigits: 2 })} {selectedDoc.currency_code}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">Artigos Listados</h3>
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 divide-y divide-slate-850 max-h-44 overflow-y-auto">
                {selectedDoc.items.map((item) => (
                  <div key={item.id} className="text-xs py-2 flex flex-col justify-between first:pt-0 last:pb-0 gap-1">
                    <p className="font-semibold text-slate-250">{item.item_description}</p>
                    <p className="text-slate-500 text-[11px]">
                      {item.quantity}x @ Kz {item.unit_price.toLocaleString('pt-AO')} = <span className="text-slate-350">Kz {item.line_subtotal.toLocaleString('pt-AO')}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-4 border-t border-slate-850">
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleDownloadPDF(selectedDoc.id)}
                isLoading={downloadingId === selectedDoc.id}
                className="text-xs font-bold"
              >
                📥 Descarregar PDF
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDeleteClick(selectedDoc.id)}
                className="text-xs font-bold"
              >
                Anular Documento
              </Button>
            </div>
          </div>
        )}

        {/* Invoice Table Card */}
        <div className="kf-card p-1.5 bg-white">
          <Table
            columns={[
              { key: 'id' as const, label: 'ID' },
              { key: 'document_number' as const, label: 'Número de Série', render: (v) => <span className="font-mono text-xs font-bold text-slate-600 tracking-wide">{v}</span> },
              {
                key: 'document_type' as const,
                label: 'Tipo',
                render: (v: string) => <span className="text-xs font-semibold text-slate-500">{v === 'FS' ? 'Simplificada' : 'Pró-forma'}</span>,
              },
              { key: 'customer_id' as const, label: 'Cliente ID', render: (v) => <span className="text-slate-500 font-semibold"># {v}</span> },
              {
                key: 'status' as const,
                label: 'Estado',
                render: (value: string) => {
                  let badgeClass = 'kf-badge-neutral';
                  if (value === 'ISSUED') badgeClass = 'kf-badge-success';
                  if (value === 'CANCELLED') badgeClass = 'kf-badge-danger';
                  if (value === 'DRAFT') badgeClass = 'kf-badge-warning';
                  return (
                    <span className={`kf-badge ${badgeClass}`}>
                      {statusLabels[value] || value}
                    </span>
                  );
                },
              },
              {
                key: 'total_amount' as const,
                label: 'Total Líquido',
                render: (v: number) => <span className="font-bold text-slate-900">Kz {v.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}</span>,
              },
              {
                key: 'issued_at' as const,
                label: 'Data de Emissão',
                render: (v: string) => <span className="text-slate-400 font-medium">{new Date(v).toLocaleDateString('pt-AO')}</span>,
              },
            ]}
            data={documents}
            rowKey="id"
            loading={loading}
            onRowClick={handleViewDetails}
            actions={(doc) => (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleViewDetails(doc)}
                className="py-1 px-3 text-[11px]"
              >
                👁️ Detalhes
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
        title="Anular Documento de Faturação"
        message="Tem a certeza de que pretende anular este documento comercial? De acordo com a regulamentação geral, esta operação registará uma anulação administrativa irreversível."
        confirmText="Confirmar Anulação"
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
