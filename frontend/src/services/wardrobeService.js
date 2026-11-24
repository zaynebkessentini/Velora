const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, token, { method = 'GET', body } = {}) {
  const response = await fetch(`${API}/api/wardrobe${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Wardrobe request failed (${response.status}).`);
  return data;
}

export const list = token => request('', token);
export const create = (token, item) => request('', token, { method: 'POST', body: { item } });
export const getOne = (token, id) => request(`/${encodeURIComponent(id)}`, token);
export const update = (token, id, item) => request(`/${encodeURIComponent(id)}`, token, { method: 'PATCH', body: { item } });
export const remove = (token, id) => request(`/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
