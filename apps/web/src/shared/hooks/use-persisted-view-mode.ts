import { useEffect, useState } from 'react';

import type { ViewMode } from '../ui/view-mode-toggle';

/**
 * Persist Grid/Lista preference (same pattern as Staff).
 * Mobile default: list; desktop default: grid — unless storage has a value.
 */
export function usePersistedViewMode(
  storageKey: string,
  options?: { mobileDefault?: ViewMode; desktopDefault?: ViewMode },
): [ViewMode, (mode: ViewMode) => void] {
  const mobileDefault = options?.mobileDefault ?? 'list';
  const desktopDefault = options?.desktopDefault ?? 'grid';

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'list' || saved === 'grid') return saved;
    } catch {
      // ignore
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px)').matches
    ) {
      return mobileDefault;
    }
    return desktopDefault;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, viewMode);
    } catch {
      // ignore
    }
  }, [storageKey, viewMode]);

  return [viewMode, setViewMode];
}
