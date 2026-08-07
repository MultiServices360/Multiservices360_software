const API_BASE = '/api/v1';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function extractErrorMessage(data: unknown, status: number): string {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return `${status}: Error en la solicitud`;
  }

  const raw = (data as { message: unknown }).message;

  if (typeof raw === 'string' && raw.trim()) {
    return `${status}: ${raw}`;
  }

  if (Array.isArray(raw)) {
    const parts = raw.filter((item): item is string => typeof item === 'string');
    if (parts.length > 0) {
      return `${status}: ${parts.join('; ')}`;
    }
  }

  if (typeof raw === 'object' && raw !== null && 'message' in raw) {
    const nested = (raw as { message: unknown }).message;
    if (typeof nested === 'string' && nested.trim()) {
      return `${status}: ${nested}`;
    }
    if (Array.isArray(nested)) {
      const parts = nested.filter(
        (item): item is string => typeof item === 'string',
      );
      if (parts.length > 0) {
        return `${status}: ${parts.join('; ')}`;
      }
    }
  }

  return `${status}: Error en la solicitud`;
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });
        return response.ok;
      } catch {
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  retried = false,
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data: unknown = await response.json().catch(() => null);

  if (
    response.status === 401 &&
    !retried &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/refresh')
  ) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiFetch<T>(path, init, true);
    }
  }

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(data, response.status),
      response.status,
      data,
    );
  }

  return data as T;
}
