import type { ReactNode } from 'react';

import { SearchField } from './search-field';
import { ViewModeToggle, type ViewMode } from './view-mode-toggle';

type PageToolbarProps = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  trailing?: ReactNode;
  className?: string;
};

export function PageToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar…',
  filters,
  viewMode,
  onViewModeChange,
  trailing,
  className = '',
}: PageToolbarProps) {
  const showView = viewMode !== undefined && onViewModeChange !== undefined;

  return (
    <div
      className={[
        'flex w-full min-w-0 max-w-full flex-col gap-2.5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="min-w-0 w-full">
        <SearchField
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
        />
      </div>

      {(filters || showView || trailing) ? (
        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
          {filters ? (
            <div className="min-w-0 w-full flex-1">{filters}</div>
          ) : null}
          {(showView || trailing) ? (
            <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
              {showView ? (
                <ViewModeToggle value={viewMode} onChange={onViewModeChange} />
              ) : null}
              {trailing}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
