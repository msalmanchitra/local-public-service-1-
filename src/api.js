const API_BASE = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Tickets & Mohalla Pulse
  getTickets: () => request('/tickets'),
  createTicket: (data) => request('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  plusOneTicket: (id) => request(`/tickets/${id}/plus-one`, { method: 'PATCH' }),
  rateTicket: (id, rating) => request(`/tickets/${id}/rate`, { method: 'PATCH', body: JSON.stringify({ rating }) }),

  // Workers, Admin Approval & Live Chat
  getWorkers: (status) => request(status ? `/workers?status=${status}` : '/workers'),
  registerWorker: (data) => request('/workers', { method: 'POST', body: JSON.stringify(data) }),
  updateWorkerStatus: (id, status, pin) =>
    request(`/workers/${id}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-pin': pin },
      body: JSON.stringify({ status })
    }),
  getWorkerChats: (id) => request(`/workers/${id}/chats`),
  sendWorkerChat: (id, sender, message) =>
    request(`/workers/${id}/chats`, { method: 'POST', body: JSON.stringify({ sender, message }) }),

  // Bills & Tax
  getBills: () => request('/bills'),
  payBill: (data) => request('/bills', { method: 'POST', body: JSON.stringify(data) }),

  // Office Tokens
  getTokens: () => request('/tokens'),
  bookToken: (data) => request('/tokens', { method: 'POST', body: JSON.stringify(data) }),
  cancelToken: (tokenId) => request(`/tokens/${tokenId}`, { method: 'DELETE' })
};