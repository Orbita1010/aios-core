const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

export interface PaginatedResponse<T = unknown> {
  items: T[];
  total: number;
  page: number;
  total_pages: number;
  has_next: boolean;
}

export class ApiClient {
  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  }

  static async request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
      }
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.detail || `API error: ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as unknown as T;
    }

    return response.json();
  }

  // ── Auth ──────────────────────────────────────────────────
  static async login(username: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    localStorage.setItem('access_token', data.access_token);
    return data;
  }

  static logout() {
    localStorage.removeItem('access_token');
  }

  static getMe() {
    return this.request('/api/v1/auth/me');
  }

  // ── Customers ─────────────────────────────────────────────
  static getCustomers<T = unknown>(limit: number = 10, offset: number = 0): Promise<PaginatedResponse<T>> {
    return this.request<PaginatedResponse<T>>(`/api/v1/customers?limit=${limit}&offset=${offset}`);
  }

  static getCustomer(id: number) {
    return this.request(`/api/v1/customers/${id}`);
  }

  static createCustomer(data: unknown) {
    return this.request('/api/v1/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static updateCustomer(id: number, data: unknown) {
    return this.request(`/api/v1/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // ── Products / Inventory ──────────────────────────────────
  static getProducts<T = unknown>(limit: number = 10, offset: number = 0): Promise<PaginatedResponse<T>> {
    return this.request<PaginatedResponse<T>>(`/api/v1/inventory/products?limit=${limit}&offset=${offset}`);
  }

  static getProduct(id: number) {
    return this.request(`/api/v1/inventory/products/${id}`);
  }

  static createProduct(data: unknown) {
    return this.request('/api/v1/inventory/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static updateProduct(id: number, data: unknown) {
    return this.request(`/api/v1/inventory/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // ── Billing ───────────────────────────────────────────────
  static getBillingDocuments<T = unknown>(limit: number = 10, offset: number = 0): Promise<PaginatedResponse<T>> {
    return this.request<PaginatedResponse<T>>(`/api/v1/billing/documents?limit=${limit}&offset=${offset}`);
  }

  static getBillingDocument(id: number) {
    return this.request(`/api/v1/billing/documents/${id}`);
  }

  static createBillingDocument(data: unknown) {
    return this.request('/api/v1/billing/documents', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static updateBillingDocument(id: number, data: unknown) {
    return this.request(`/api/v1/billing/documents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static deleteBillingDocument(id: number) {
    return this.request(`/api/v1/billing/documents/${id}`, {
      method: 'DELETE',
    });
  }

  static getInvoicePdf(id: number) {
    const token = this.getToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    return fetch(`${API_BASE_URL}/api/v1/billing/documents/${id}/invoice.pdf`, { headers })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to download PDF');
        return res.blob();
      });
  }

  // ── Orders ────────────────────────────────────────────────
  static getOrders<T = unknown>(limit: number = 10, offset: number = 0): Promise<PaginatedResponse<T>> {
    return this.request<PaginatedResponse<T>>(`/api/v1/orders?limit=${limit}&offset=${offset}`);
  }

  static getOrder(id: number): Promise<any> {
    return this.request<any>(`/api/v1/orders/${id}`);
  }

  static createOrder(data: unknown) {
    return this.request('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static updateOrder(id: number, data: unknown) {
    return this.request(`/api/v1/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static deleteOrder(id: number) {
    return this.request(`/api/v1/orders/${id}`, {
      method: 'DELETE',
    });
  }

  // ── Reports ───────────────────────────────────────────────
  static getSalesReport(startDate: string, endDate: string) {
    return this.request(`/api/v1/reports/sales?start_date=${startDate}&end_date=${endDate}`);
  }

  static getDashboardSummary() {
    return this.request('/api/v1/reports/dashboard/summary');
  }

  static getDashboardMetrics() {
    return this.request('/api/v1/reports/dashboard/metrics');
  }

  // ── Fiscal ────────────────────────────────────────────────
  static validateNif(nif: string) {
    return this.request(`/api/v1/fiscal/validate-nif?nif=${nif}`);
  }

  static getFiscalSeries() {
    return this.request('/api/v1/fiscal/series');
  }

  static createFiscalSeries(data: unknown) {
    return this.request('/api/v1/fiscal/series', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}
