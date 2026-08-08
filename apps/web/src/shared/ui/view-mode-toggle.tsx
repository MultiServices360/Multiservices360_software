export type ViewMode = 'grid' | 'list';

function IconGrid({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

function IconList({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

type ViewModeToggleProps = {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
  className?: string;
  gridLabel?: string;
  listLabel?: string;
};

export function ViewModeToggle({
  value,
  onChange,
  className = '',
  gridLabel = 'Grid',
  listLabel = 'Lista',
}: ViewModeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Vista"
      className={[
        'inline-flex shrink-0 rounded-xl border border-border bg-surface p-0.5 shadow-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {(
        [
          { mode: 'grid' as const, label: gridLabel, icon: IconGrid },
          { mode: 'list' as const, label: listLabel, icon: IconList },
        ] as const
      ).map(({ mode, label, icon: Icon }) => {
        const active = value === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            aria-pressed={active}
            className={[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
              active
                ? 'bg-brand text-white'
                : 'text-fg-muted hover:bg-brand-soft hover:text-brand',
            ].join(' ')}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
