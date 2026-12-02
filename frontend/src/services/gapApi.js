const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(token, path = '', options = {}) {
  const response = await fetch(`${API}/api/gaps${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  });
  if (response.status === 204) return {};
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Shopping list request failed (${response.status}).`);
  return data;
}
export const list = token => request(token);
export const create = (token, name, category) => request(token, '', { method: 'POST', body: JSON.stringify({ name, category }) });
export const remove = (token, id) => request(token, `/${encodeURIComponent(id)}`, { method: 'DELETE' });
