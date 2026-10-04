import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

/**
 * Sync listing filters with URL search params (replace: true).
 * Omits keys that match defaults so URLs stay short.
 * Pass a stable `defaults` object (module-level constant).
 */
export function useListingSearchParams(defaults: Record<string, string>) {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultsRef = useRef(defaults);
  defaultsRef.current = defaults;

  const params = useMemo(() => {
    const defs = defaultsRef.current;
    const next: Record<string, string> = { ...defs };
    for (const key of Object.keys(defs)) {
      const raw = searchParams.get(key);
      if (raw != null && raw !== '') {
        next[key] = raw;
      }
    }
    return next;
  }, [searchParams]);

  const getParam = useCallback(
    (key: string): string => {
      return params[key] ?? defaultsRef.current[key] ?? '';
    },
    [params],
  );

  const setParams = useCallback(
    (patch: Record<string, string | undefined>) => {
      const defs = defaultsRef.current;
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            const def = defs[key];
            if (value == null || value === '' || value === def) {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setParam = useCallback(
    (key: string, value: string) => {
      setParams({ [key]: value });
    },
    [setParams],
  );

  return { params, getParam, setParam, setParams };
}

/** Live search input + debounced `q` written via callback. */
export function useListingQueryParam(
  urlQ: string,
  setUrlQ: (q: string) => void,
  debounceMs = 300,
) {
  const [query, setQuery] = useState(urlQ);

  useEffect(() => {
    setQuery(urlQ);
  }, [urlQ]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const trimmed = query.trim();
      if (trimmed !== urlQ) setUrlQ(trimmed);
    }, debounceMs);
    return () => window.clearTimeout(id);
  }, [query, urlQ, setUrlQ, debounceMs]);

  return { query, setQuery };
}

export function useListingReturnPath(): string {
  const location = useLocation();
  return `${location.pathname}${location.search}`;
}

export function readReturnTo(state: unknown, fallback: string): string {
  if (
    state &&
    typeof state === 'object' &&
    'returnTo' in state &&
    typeof (state as { returnTo: unknown }).returnTo === 'string' &&
    (state as { returnTo: string }).returnTo.startsWith('/')
  ) {
    return (state as { returnTo: string }).returnTo;
  }
  return fallback;
}
