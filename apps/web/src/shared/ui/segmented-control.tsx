type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  size?: 'sm' | 'md';
};

/**
 * Full-width segmented filters that wrap instead of forcing horizontal page scroll.
 * Mobile: 2-column grid. sm+: equal flex row.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  size = 'md',
}: SegmentedControlProps<T>) {
  const pad = size === 'sm' ? 'px-2 py-1.5 text-[11px] sm:text-xs' : 'px-2.5 py-1.5 text-xs sm:text-[13px]';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={[
        'grid w-full min-w-0 grid-cols-2 gap-0.5 rounded-xl border border-border bg-[color-mix(in_srgb,var(--brand)_5%,var(--surface))] p-0.5 shadow-sm sm:flex sm:flex-wrap',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            title={opt.label}
            className={[
              'min-w-0 cursor-pointer rounded-lg font-semibold transition sm:flex-1',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
              'truncate text-center',
              pad,
              active
                ? 'bg-brand text-white shadow-sm'
                : 'text-[color-mix(in_srgb,var(--brand)_55%,var(--fg-muted))] hover:bg-brand-soft hover:text-brand',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
