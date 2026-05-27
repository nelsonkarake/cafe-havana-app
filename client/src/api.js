const BASE = '/api';

function token() {
  return localStorage.getItem('token');
}

async function req(path, options = {}) {
  const t = token();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  login: (body) => req('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => req('/auth/me'),

  getGuests: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    ).toString();
    return req(`/guests${qs ? `?${qs}` : ''}`);
  },
  getGuest: (id) => req(`/guests/${id}`),
  createGuest: (body) => req('/guests', { method: 'POST', body: JSON.stringify(body) }),
  updateGuest: (id, body) => req(`/guests/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteGuest: (id) => req(`/guests/${id}`, { method: 'DELETE' }),

  getDashboard: () => req('/dashboard'),

  exportCsv: async () => {
    const t = token();
    const res = await fetch(`${BASE}/guests/export/csv`, {
      headers: { Authorization: `Bearer ${t}` },
    });
    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guests-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
