export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// A blank setting selects the existing Next.js /api proxy. Never attach a
// bearer token to a URL with credentials, query parameters or an arbitrary path.
export function apiOrigins(setting = ''): string[] {
  const values = setting.split(',').map(s => s.trim()).filter(Boolean);
  if (!values.length) return [''];
  const origins = values.map(value => {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
        url.search || url.hash || !/^\/(api\/?)?$/.test(url.pathname)) {
      throw new Error('В NEXT_PUBLIC_API_URL укажите адреса API через запятую');
    }
    return url.origin;
  });
  return [...new Set(origins)];
}

async function fetchJson<T>(url: string, init: RequestInit, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { ...init, signal, cache: 'no-store', redirect: 'error' });
  if (!res.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    throw new ApiError(502, 'Вместо JSON получен ответ другого формата. Проверьте адрес API.');
  }
  const data = await res.json();
  if (!res.ok) {
    throw new ApiError(res.status, typeof data?.error === 'string' ? data.error : 'Ошибка сервера');
  }
  if (data === null || typeof data !== 'object') throw new ApiError(502, 'Некорректный ответ API');
  return data as T;
}

async function firstSuccess<T>(
  origins: string[], run: (origin: string, signal: AbortSignal) => Promise<T>,
  external?: AbortSignal | null,
): Promise<T> {
  const stop = new AbortController();
  const timeout = setTimeout(() => stop.abort(), 15_000);
  const cancel = () => stop.abort();
  external?.addEventListener('abort', cancel, { once: true });
  try {
    external?.throwIfAborted();
    // Race through body parsing, so a fast error page never wins over a valid response.
    return await Promise.any(origins.map(origin => run(origin, stop.signal)));
  } catch (error) {
    external?.throwIfAborted();
    if (!(error instanceof AggregateError)) throw error;
    const responses = error.errors.filter((e): e is ApiError => e instanceof ApiError);
    const clientError = responses.find(e => e.status >= 400 && e.status < 500 && e.status !== 401);
    if (clientError) throw clientError;
    // A single stale replica must not clear a working session.
    if (responses.length === origins.length && responses.every(e => e.status === 401)) throw responses[0];
    throw responses.find(e => e.status >= 500) ??
      new ApiError(503, 'Сервер не ответил. Проверьте соединение и попробуйте позже.');
  } finally {
    clearTimeout(timeout);
    external?.removeEventListener('abort', cancel);
    stop.abort();
  }
}

export async function apiRequest<T>(origins: string[], path: string, init: RequestInit): Promise<T> {
  const method = (init.method || 'GET').toUpperCase();
  if (method === 'GET') {
    return firstSuccess(origins, (origin, signal) => fetchJson<T>(origin + path, init, signal), init.signal);
  }

  // Aborting a POST cannot undo a committed transaction. Race the database
  // readiness checks instead and deliver the mutation exactly once from here.
  const selected = origins.length === 1 ? origins[0] : await firstSuccess(origins, async (origin, signal) => {
    const health = await fetchJson<{ ok: boolean }>(origin + '/api/health', {}, signal);
    if (health.ok !== true) throw new ApiError(503, 'Сервис временно недоступен');
    return origin;
  }, init.signal);
  return firstSuccess([selected], (origin, signal) => fetchJson<T>(origin + path, init, signal), init.signal);
}
