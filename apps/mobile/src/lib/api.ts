/** HTTP client for the Worker API. */
export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? 'http://localhost:8787';
/** Privacy policy page served by the Worker. */
export const PRIVACY_URL = `${API_URL}/privacy`;

export class ApiFailure extends Error {
  constructor(
    public status: number,
    public code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

/** Token of the active home; the session keeps the list of homes. */
let token: string | null = null;
let onUnauthorized: ((token: string) => void) | null = null;

export function setToken(t: string | null): void {
  token = t;
}

export function hasToken(): boolean {
  return !!token;
}

/** Called with the token that got a 401 (logged out by the server, child removed). */
export function setUnauthorizedHandler(fn: (token: string) => void): void {
  onUnauthorized = fn;
}

interface RequestOptions {
  json?: unknown;
  raw?: Blob;
  contentType?: string;
  /** Don't trigger a logout on 401 (login form, invite redemption). */
  public?: boolean;
  /** Use this session instead of the active one (other homes on a child's phone). */
  token?: string;
  /** Extra request headers (If-None-Match for the notebook). */
  headers?: Record<string, string>;
}

export async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { ...opts.headers };
  const auth = opts.public ? null : (opts.token ?? token);
  if (auth) headers.Authorization = `Bearer ${auth}`;
  let body: BodyInit | undefined;
  if (opts.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.json);
  } else if (opts.raw) {
    headers['Content-Type'] = opts.contentType ?? opts.raw.type;
    body = opts.raw;
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body });
  } catch {
    throw new ApiFailure(0, 'network');
  }
  // Not modified (a conditional GET): the caller's copy is current.
  if (res.status === 304) return null as T;
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok) {
    const err = (data ?? {}) as { error?: string; message?: string };
    if (res.status === 401 && auth) onUnauthorized?.(auth);
    throw new ApiFailure(res.status, err.error ?? `http_${res.status}`, err.message);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, opts: Omit<RequestOptions, 'json' | 'raw'> = {}) => request<T>('GET', path, opts),
  post: <T>(path: string, json?: unknown, opts: Omit<RequestOptions, 'json'> = {}) =>
    request<T>('POST', path, { ...opts, json: json ?? {} }),
  patch: <T>(path: string, json: unknown) => request<T>('PATCH', path, { json }),
  put: <T>(path: string, json: unknown) => request<T>('PUT', path, { json }),
  del: <T>(path: string) => request<T>('DELETE', path),
  upload: <T>(path: string, blob: Blob) => request<T>('PUT', path, { raw: blob }),
};
