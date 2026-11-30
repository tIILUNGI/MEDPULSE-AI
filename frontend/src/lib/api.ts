import { localApi } from './localApi';

const configured = import.meta.env.VITE_API_URL;
export const isLocalMode = configured === 'local' || (!configured && import.meta.env.PROD);
const API = configured && configured !== 'local' ? configured : 'http://localhost:8000/api/v1';

export function getToken() { return localStorage.getItem('medpulse_token'); }
export function setToken(token: string) { localStorage.setItem('medpulse_token', token); }
export function clearToken() { localStorage.removeItem('medpulse_token'); localStorage.removeItem('medpulse_local_user'); }

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as any || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...init, headers });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try { const body = await res.json(); detail = body.detail?.reason || body.detail || detail; } catch {}
    throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
  }
  return res.json();
}

const remoteApi = {
  login: (email: string, password: string) => request<{access_token:string}>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (payload: { full_name: string; email: string; password: string }) => request<{access_token:string}>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  forgotPassword: (email: string) => request<{ok:boolean; message:string; dev_reset_token?:string}>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload: { token: string; new_password: string }) => request<{ok:boolean}>('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  overview: () => request('/overview'),
  countries: () => request('/countries'),
  indicators: () => request('/indicators'),
  observations: (params: Record<string, string>) => { const q = new URLSearchParams(params).toString(); return request(`/observations${q ? `?${q}` : ''}`); },
  comparison: (indicator_key: string, year?: string) => request(`/analytics/comparison?indicator_key=${encodeURIComponent(indicator_key)}${year ? `&year=${year}` : ''}`),
  efficiency: () => request('/analytics/efficiency'),
  dataQuality: () => request('/data-quality'),
  predict: (payload: any) => request('/predictions', { method: 'POST', body: JSON.stringify(payload) }),
  assistant: (question: string, language: string) => request('/assistant/query', { method: 'POST', body: JSON.stringify({ question, language }) }),
  reports: () => request('/reports'),
  updateProfile: (payload: { full_name: string }) => request('/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  changePassword: (payload: { current_password: string; new_password: string }) => request('/auth/me/password', { method: 'POST', body: JSON.stringify(payload) }),
};

export const api: typeof remoteApi = isLocalMode ? (localApi as any) : remoteApi;
