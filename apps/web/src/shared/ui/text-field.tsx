import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

const inputBaseClass =
  'w-full rounded-xl border border-border bg-surface text-sm text-fg shadow-sm outline-none transition placeholder:text-fg-muted focus:border-brand/40 focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60';

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md';
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
};

export function TextField({
  label,
  error,
  hint,
  size = 'md',
  startAdornment,
  endAdornment,
  className = '',
  id,
  ...rest
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const sizeClass = size === 'sm' ? 'h-9 text-[13px]' : 'h-10';
  const padLeft = startAdornment ? 'pl-9' : 'px-3';
  const padRight = endAdornment ? 'pr-9' : startAdornment ? 'pr-3' : '';

  return (
    <label className={['block space-y-1', className].filter(Boolean).join(' ')}>
      {label ? (
        <span className="text-sm font-medium text-fg">{label}</span>
      ) : null}
      <span className="relative block">
        {startAdornment ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted">
            {startAdornment}
          </span>
        ) : null}
        <input
          id={inputId}
          className={[
            inputBaseClass,
            'min-w-0 max-w-full',
            sizeClass,
            padLeft,
            padRight,
            error ? 'border-brand/60 focus:border-brand focus:ring-brand/20' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        {endAdornment ? (
          <span className="absolute top-1/2 right-3 -translate-y-1/2 text-fg-muted">
            {endAdornment}
          </span>
        ) : null}
      </span>
      {error ? <span className="block text-xs text-brand">{error}</span> : null}
      {!error && hint ? (
        <span className="block text-[12px] text-fg-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export { inputBaseClass };
