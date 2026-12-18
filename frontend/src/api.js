const API_BASE = '/api';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('tokar_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Ошибка запроса (${res.status})`);
  }
  return data;
}

export function formatPrice(amountRub) {
  const val = Math.round(Number(amountRub) || 0);
  return `${val.toLocaleString('ru-RU')} ₽`;
}
