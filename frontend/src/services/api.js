// Every call to the backend goes through this Axios client.
import axios from 'axios';

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

export const getToken = () => sessionStorage.getItem('velora_auth_token') || '';
export const setToken = (token) =>
  token ? sessionStorage.setItem('velora_auth_token', token) : sessionStorage.removeItem('velora_auth_token');

// Attach the JWT to each request.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Return the data directly, and sign out when the server rejects the token.
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response, config } = error;
    const isAuthForm = ['/auth/login', '/auth/signup'].includes(config?.url);
    if (response?.status === 401 && getToken() && !isAuthForm) {
      setToken('');
      window.dispatchEvent(new Event('velora:expired'));
    }
    return Promise.reject(
      new Error(response?.data?.message || response?.data?.msg || 'The server could not be reached'),
    );
  },
);

const itemUrl = (id) => `/wardrobe/items/${encodeURIComponent(id)}`;

export const authApi = {
  login: (body) => client.post('/auth/login', body),
  signup: (body) => client.post('/auth/signup', body),
  me: () => client.get('/auth/me'),
};
export const wardrobeApi = {
  getPage: (page, limit = 12) => client.get('/wardrobe', { params: { page, limit } }),
  getOne: (id) => client.get(itemUrl(id)),
  create: (item) => client.post('/wardrobe/items', { item }),
  update: (id, item) => client.put(itemUrl(id), { item }),
  remove: (id) => client.delete(itemUrl(id)),
};
export const dataApi = {
  get: (kind) => client.get(`/data/${kind}`),
  save: (kind, data) => client.put(`/data/${kind}`, { data }),
};
export const aiApi = {
  status: () => client.get('/ai/status'),
  generate: (request) => client.post('/ai/generate', { request }),
  gaps: () => client.post('/ai/gaps', {}),
  styleCheck: (body) => client.post('/ai/style-check', body),
  styleCheckStatus: () => client.get('/ai/style-check/status'),
};
export const subscriptionApi = {
  get: () => client.get('/subscription'),
  purchase: (card) => client.post('/subscription/purchase', card),
};
export const adminApi = {
  list: (params) => client.get('/admin/users', { params }),
  create: (body) => client.post('/admin/users', body),
  update: (id, body) => client.put(`/admin/users/${id}`, body),
  remove: (id) => client.delete(`/admin/users/${id}`),
};
export const partnerApi = {
  mine: () => client.get('/partner/products/mine'),
  submit: (body) => client.post('/partner/products', body),
  shop: () => client.get('/partner/products/shop'),
  admin: () => client.get('/partner/products/admin'),
  review: (id, status) => client.patch(`/partner/products/admin/${id}`, { status }),
};
