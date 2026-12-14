const BASE = import.meta.env.VITE_API_URL ?? '/api';

let csrfToken: string | null = null;

export async function api<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(options.method ?? 'GET')) headers.set('X-CSRF-Token', csrfToken);
  const res = await fetch(`${BASE}${path}`, { ...options, headers, credentials: 'include' });
  const text = await res.text();
  const data = text ? (() => { try { return JSON.parse(text); } catch { return { message: text }; } })() : {};
  if (!res.ok) {
    const err = new Error((data as { message?: string; error?: string }).message ?? (data as { error?: string }).error ?? `HTTP ${res.status}`);
    (err as { status?: number; data?: unknown }).status = res.status;
    (err as { data?: unknown }).data = data;
    throw err;
  }
  return data as T;
}

export async function publicApi<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const text = await res.text();
  const data = text ? (() => { try { return JSON.parse(text); } catch { return { message: text }; } })() : {};
  if (!res.ok) {
    const err = new Error((data as { message?: string; error?: string }).message ?? (data as { error?: string }).error ?? `HTTP ${res.status}`) as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export async function refreshCsrf(): Promise<string> {
  const data = await api<{ csrfToken: string }>('/auth/csrf');
  csrfToken = data.csrfToken;
  return csrfToken;
}

export function setCsrf(token: string | null): void { csrfToken = token; }
export function getCsrf(): string | null { return csrfToken; }
