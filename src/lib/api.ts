export type ApiUser = { email: string; name: string; role?: 'student' | 'creator' };

const API_BASE = import.meta.env.VITE_API_BASE || '';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('aerolab_token');
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as Record<string, string> || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export const api = {
  sendOtp: (email: string) => request<{ ok: boolean; message: string; demo?: boolean; codeHint?: string }>('/api/auth/send-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyOtp: (email: string, otp: string) => request<{ ok: boolean; token: string; user: ApiUser }>('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  register: (payload: { name?: string; email: string; password: string }) => request<{ ok: boolean; token: string; user: ApiUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) => request<{ ok: boolean; token: string; user: ApiUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  creatorLogin: (email: string, password: string) => request<{ ok: boolean; token: string; user: ApiUser }>('/api/auth/creator-login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request<{ ok: boolean; user: ApiUser }>('/api/auth/me'),
  creatorInfo: () => request<{ ok: boolean; creatorEmail: string }>('/api/auth/creator-info'),
  adminUsers: () => request<{ ok: boolean; total: number; users: Array<{ email: string; name: string; firstSeenAt: string; lastSeenAt: string; loginCount: number; lastIp?: string; userAgent?: string }> }>('/api/admin/users'),
  adminDescriptions: () => request<{ ok: boolean; total: number; descriptions: Array<{ id: string; createdAt: string; headline?: string; description?: string; highlights?: string[]; source?: string }> }>('/api/admin/descriptions'),
  adminActivity: () => request<{ ok: boolean; total: number; activity: Array<{ id: string; email: string; name: string; type: string; detail: string; meta?: Record<string, unknown>; createdAt: string }>; helpRequests: Array<{ id: string; name?: string; email?: string; topic?: string; message?: string; answer?: string; source?: string; createdAt: string }> }>('/api/admin/activity'),

  aircraft: (params: { q?: string; category?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.category) sp.set('category', params.category);
    const qs = sp.toString();
    return request<{ ok: boolean; results: any[]; categories: string[] }>(`/api/aircraft${qs ? `?${qs}` : ''}`);
  },
  searchAircraft: (q: string) => request<{ ok: boolean; query: string; results: any[]; source: string; explanation: string }>(`/api/aircraft/search?q=${encodeURIComponent(q)}`),
  aircraftById: (id: string) => request<{ ok: boolean; aircraft: any; animationProfile: any }>(`/api/aircraft/${encodeURIComponent(id)}`),

  describe: () => request<any>('/api/ai/describe'),
  help: (payload: { name?: string; email?: string; topic?: string; message: string }) => request<{ ok: boolean; answer: string; source: string; id: string }>('/api/ai/help', { method: 'POST', body: JSON.stringify(payload) }),
  formulas: () => request<{ ok: boolean; formulas: any[] }>('/api/ai/formulas'),
  calculate: (payload: { formulaKey: string; inputs: any }) => request<any>('/api/ai/calculate', { method: 'POST', body: JSON.stringify(payload) }),
  animationProfile: (params: { aircraftId?: string; engineType?: string }) => {
    const sp = new URLSearchParams();
    if (params.aircraftId) sp.set('aircraftId', params.aircraftId);
    if (params.engineType) sp.set('engineType', params.engineType);
    return request<{ ok: boolean; profile: any; aircraft: any }>(`/api/ai/animation-profile?${sp.toString()}`);
  },
};
