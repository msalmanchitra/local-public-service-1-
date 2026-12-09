const API_BASE = import.meta.env.VITE_API_URL || 'https://backend-02-six.vercel.app/api';

const firstValue = (record, ...keys) => {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return undefined;
};

const toDatabaseFields = (value) => {
  if (Array.isArray(value)) return value.map(toDatabaseFields);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
      toDatabaseFields(item)
    ])
  );
};

const normalizeTicket = (ticket) => ({
  ...ticket,
  id: String(firstValue(ticket, 'id', 'ticket_id') ?? ''),
  photoUrl: firstValue(ticket, 'photoUrl', 'photo_url') ?? null,
  plusOnes: Number(firstValue(ticket, 'plusOnes', 'plus_ones') ?? 0),
  submittedAt: firstValue(ticket, 'submittedAt', 'submitted_at') ?? '',
  statusStep: Number(firstValue(ticket, 'statusStep', 'status_step') ?? 1),
  statusLabel: firstValue(ticket, 'statusLabel', 'status_label', 'status') ?? 'Submitted',
  officerNote: firstValue(ticket, 'officerNote', 'officer_note') ?? ''
});

const normalizeWorker = (worker) => ({
  ...worker,
  id: String(firstValue(worker, 'id', 'worker_id') ?? ''),
  name: firstValue(worker, 'name', 'worker_name') ?? '',
  photo: firstValue(worker, 'photo', 'photo_url') ?? '',
  experience: Number(firstValue(worker, 'experience', 'experience_years', 'years_experience') ?? 0),
  fee: Number(firstValue(worker, 'fee', 'expected_fee') ?? 0),
  submittedAt: firstValue(worker, 'submittedAt', 'submitted_at', 'created_at') ?? '',
  terminatedAt: firstValue(worker, 'terminatedAt', 'terminated_at') ?? ''
});

const normalizeWorkerReport = (report) => ({
  ...report,
  id: String(firstValue(report, 'id', 'report_id') ?? ''),
  workerId: String(firstValue(report, 'workerId', 'worker_id') ?? ''),
  workerName: firstValue(report, 'workerName', 'worker_name') ?? '',
  workerPhone: firstValue(report, 'workerPhone', 'worker_phone') ?? '',
  contact: firstValue(report, 'contact', 'citizen_phone', 'contact_phone') ?? '',
  reason: firstValue(report, 'reason', 'report_reason') ?? '',
  details: firstValue(report, 'details', 'report_details') ?? '',
  status: firstValue(report, 'status', 'report_status') ?? 'pending',
  evidence: firstValue(report, 'evidence', 'evidence_url', 'photo_url') ?? '',
  submittedAt: firstValue(report, 'submittedAt', 'submitted_at', 'created_at') ?? '',
  reviewedAt: firstValue(report, 'reviewedAt', 'reviewed_at') ?? ''
});

const normalizeChat = (message) => ({
  ...message,
  id: String(firstValue(message, 'id', 'chat_id', 'message_id') ?? ''),
  text: firstValue(message, 'text', 'message') ?? '',
  sentAt: firstValue(message, 'sentAt', 'sent_at', 'created_at') ?? ''
});

const normalizeBill = (bill) => ({
  ...bill,
  txnId: firstValue(bill, 'txnId', 'txn_id', 'transaction_id') ?? '',
  utilityName: firstValue(bill, 'utilityName', 'utility_name') ?? '',
  consumerId: firstValue(bill, 'consumerId', 'consumer_id') ?? '',
  consumerName: firstValue(bill, 'consumerName', 'consumer_name', 'citizen_name') ?? '',
  method: firstValue(bill, 'method', 'payment_method') ?? '',
  paidAt: firstValue(bill, 'paidAt', 'paid_at', 'created_at') ?? '',
  amount: Number(firstValue(bill, 'amount') ?? 0)
});

const normalizeToken = (token) => ({
  ...token,
  id: firstValue(token, 'id', 'tokenId', 'token_id'),
  name: firstValue(token, 'name', 'citizen_name', 'full_name') ?? '',
  phone: firstValue(token, 'phone', 'citizen_phone') ?? '',
  department: firstValue(token, 'department', 'office', 'office_name', 'office_department') ?? '',
  appointmentDate: firstValue(token, 'appointmentDate', 'visit_date', 'appointment_date', 'date') ?? '',
  tokenNumber: firstValue(token, 'tokenNumber', 'token_number', 'number')
});

const normalizeList = (value, normalize, key) => {
  const rows = Array.isArray(value) ? value : value?.data ?? value?.[key];
  return Array.isArray(rows) ? rows.filter((row) => row && typeof row === 'object').map(normalize) : [];
};

const responseRecord = (value) => (
  value?.data && typeof value.data === 'object' && !Array.isArray(value.data)
    ? value.data
    : value
);

const normalizeCreatedRecord = (payload, result, normalize) => {
  const record = responseRecord(result);
  return record && typeof record === 'object'
    ? normalize({ ...payload, ...record })
    : record;
};

const request = async (path, options = {}) => {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'API Request Failed');
  return data;
};

export const api = {
  // Tickets, Issues, Overpricing & Mohalla Pulse
  getTickets: async () => normalizeList(await request('/tickets'), normalizeTicket, 'tickets'),
  createTicket: async (payload) => {
    const result = await request('/tickets', {
      method: 'POST',
      body: JSON.stringify(toDatabaseFields(payload))
    });
    return normalizeCreatedRecord(payload, result, normalizeTicket);
  },
  updateTicketStatus: (id, status, adminNote, adminPin) =>
    request(`/tickets/${id}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-pin': adminPin },
      body: JSON.stringify(toDatabaseFields({ status, adminNote })),
    }),
  plusOneTicket: (id) => request(`/tickets/${id}/plus-one`, { method: 'PATCH' }),
  rateTicket: (id, rating) => request(`/tickets/${id}/rate`, { method: 'PATCH', body: JSON.stringify({ rating }) }),

  // Workers, Registration, Reports, Admin & Chat
  getWorkers: async (status) => normalizeList(
    await request(`/workers${status ? `?status=${encodeURIComponent(status)}` : ''}`),
    normalizeWorker,
    'workers'
  ),
  registerWorker: async (payload) => {
    const result = await request('/workers', {
      method: 'POST',
      body: JSON.stringify(toDatabaseFields(payload))
    });
    return normalizeCreatedRecord(payload, result, normalizeWorker);
  },
  updateWorkerStatus: (id, status, adminPin) =>
    request(`/workers/${id}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-pin': adminPin },
      body: JSON.stringify({ status }),
    }),
  reportWorker: async (id, payload) => {
    const result = await request(`/workers/${id}/report`, {
      method: 'POST',
      body: JSON.stringify(toDatabaseFields(payload))
    });
    return normalizeCreatedRecord(payload, result, normalizeWorkerReport);
  },
  getWorkerReports: async (adminPin) => normalizeList(
    await request('/workers/reports/all', { headers: { 'x-admin-pin': adminPin } }),
    normalizeWorkerReport,
    'reports'
  ),
  updateWorkerReportStatus: (id, status, adminPin) =>
    request(`/workers/reports/${id}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-pin': adminPin },
      body: JSON.stringify({ status })
    }),
  getWorkerChats: async (id) => normalizeList(await request(`/workers/${id}/chats`), normalizeChat, 'messages'),
  sendWorkerChat: (id, payload) => request(`/workers/${id}/chats`, {
    method: 'POST',
    body: JSON.stringify(toDatabaseFields(payload))
  }),

  // Bills & Office Tokens
  getPaidBills: async () => normalizeList(await request('/bills'), normalizeBill, 'bills'),
  payBill: async (payload) => {
    const result = await request('/bills', {
      method: 'POST',
      body: JSON.stringify(toDatabaseFields(payload))
    });
    return normalizeCreatedRecord(payload, result, normalizeBill);
  },
  getTokens: async () => normalizeList(await request('/tokens'), normalizeToken, 'tokens'),
  bookToken: async (payload) => {
    const result = await request('/tokens', {
      method: 'POST',
      body: JSON.stringify(toDatabaseFields(payload))
    });
    return normalizeCreatedRecord(payload, result, normalizeToken);
  },
  cancelToken: (tokenId) => request(`/tokens/${tokenId}`, { method: 'DELETE' }),
};