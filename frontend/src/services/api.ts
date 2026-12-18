import axios, { AxiosError } from 'axios';

const SESSION_KEY = 'itdesk.session';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5080',
  headers: { 'Content-Type': 'application/json' },
});

export interface StoredSession { token: string; expiresAt: string; user: { id: number; fullName: string; email: string; role: 'Admin' | 'Staff' } }

export const session = {
  get(): StoredSession | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw) as StoredSession;
      if (new Date(s.expiresAt).getTime() <= Date.now()) { localStorage.removeItem(SESSION_KEY); return null; }
      return s;
    } catch { return null; }
  },
  set(s: StoredSession) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); },
  clear() { localStorage.removeItem(SESSION_KEY); },
};

// Lampirkan JWT di setiap request.
api.interceptors.request.use((config) => {
  const s = session.get();
  if (s) config.headers.Authorization = `Bearer ${s.token}`;
  return config;
});

// 401 pada endpoint non-auth = token hilang/kedaluwarsa -> bersihkan sesi & beri tahu AuthContext.
api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const url = err.config?.url ?? '';
    if (err.response?.status === 401 && !url.includes('/api/auth/')) {
      session.clear();
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(err);
  },
);

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ErrorBody { status?: number; message?: string; errors?: Record<string, string[]> }

export function toApiError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    if (!err.response) return new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend sedang berjalan.');
    const body = (err.response.data ?? {}) as ErrorBody;
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(body.errors ?? {})) fields[k] = v[0];
    const fallback: Record<number, string> = {
      401: 'Sesi tidak valid. Silakan login kembali.',
      403: 'Anda tidak memiliki izin untuk aksi ini.',
      404: 'Data tidak ditemukan.',
      500: 'Terjadi kesalahan pada server.',
    };
    return new ApiError(err.response.status, body.message ?? fallback[err.response.status] ?? 'Permintaan gagal.', fields);
  }
  return new ApiError(-1, err instanceof Error ? err.message : 'Terjadi kesalahan tak terduga.');
}
