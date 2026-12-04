const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(token, path = '', options = {}) {
  const response = await fetch(`${API}/api/partner/products${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Partner request failed (${response.status}).`);
  return data;
}
export const mine = token => request(token, '/mine');
export const submit = (token, product) => request(token, '', { method: 'POST', body: JSON.stringify(product) });
export const shop = () => request('', '/shop');
export const adminList = token => request(token, '/admin');
export const review = (token, id, status) => request(token, `/admin/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) });
