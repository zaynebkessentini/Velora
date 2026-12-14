const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(token, path = '', options = {}) {
  const response = await fetch(`${API}/api/plans${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  });
  if (response.status === 204) return {};
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Planner request failed (${response.status}).`);
  return data;
}

export const list = token => request(token);
export const save = (token, outfitId, plannedFor) => request(token, '', { method: 'PUT', body: JSON.stringify({ outfitId, plannedFor }) });
export const remove = (token, day) => request(token, `/${encodeURIComponent(day)}`, { method: 'DELETE' });
