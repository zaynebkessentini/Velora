const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, {method = 'GET', body, token} = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {'Content-Type': 'application/json', ...(token ? {Authorization: `Bearer ${token}`} : {})},
    ...(body ? {body: JSON.stringify(body)} : {})
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}

export const signup = details => request('/api/auth/signup', {method: 'POST', body: details});
export const login = details => request('/api/auth/login', {method: 'POST', body: details});
export const getMe = token => request('/api/auth/me', {token});
