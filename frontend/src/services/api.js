const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  getHome: () => request('/home'),
  searchProducts: (q = '', warehouse = '') =>
    request(`/products/search?q=${encodeURIComponent(q)}&warehouse=${encodeURIComponent(warehouse)}`),
  connectAgent: (agentId) =>
    request('/agents/connect', { method: 'POST', body: JSON.stringify({ agentId }) }),
  listOrders: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/orders?${qs.toString()}`);
  },
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  syncStoreOrders: () =>
    request('/orders/sync', { method: 'POST' }),
  bulkUpdateOrders: (payload) =>
    request('/orders/bulk', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrderRemark: (id, remark) =>
    request(`/orders/${id}/remark`, { method: 'PATCH', body: JSON.stringify({ remark }) }),
  deleteOrder: (id) =>
    request(`/orders/${id}`, { method: 'DELETE' })
};
