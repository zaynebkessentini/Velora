const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(token, options = {}) {
  const response = await fetch(`${API}/api/outfits`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Outfit request failed (${response.status}).`);
  return data;
}

export const list = token => request(token);
export const create = (token, name, itemIds) => request(token, { method: 'POST', body: JSON.stringify({ name, itemIds }) });
