import { useState, type ReactNode } from 'react';

export interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string | null;
  required?: boolean;
  disabled?: boolean;
  startIcon?: ReactNode;
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  placeholder,
  error,
  required,
  disabled,
  startIcon,
}: FieldProps) {
  const isPassword = type === 'password';
  const [showPassword, setShowPassword] = useState(false);
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <label className="block space-y-1.5 text-left">
      <span className="flex items-center justify-between text-xs font-semibold tracking-wide text-fg">
        <span>{label}</span>
        {required ? <span className="text-brand">*</span> : null}
      </span>

      <span className="relative block">
        {startIcon ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted">
            {startIcon}
          </span>
        ) : null}

        <input
          className={[
            'w-full rounded-xl border bg-surface text-sm text-fg shadow-xs outline-none transition duration-150',
            'placeholder:text-fg-muted/60 disabled:cursor-not-allowed disabled:opacity-60',
            startIcon ? 'pl-9.5' : 'pl-3.5',
            isPassword ? 'pr-10' : 'pr-3.5',
            'py-2.5',
            error
              ? 'border-brand/60 focus:border-brand focus:ring-2 focus:ring-brand/20'
              : 'border-border focus:border-brand/50 focus:ring-2 focus:ring-brand/15',
          ].join(' ')}
          type={resolvedType}
          value={value}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />

        {isPassword ? (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-fg-muted transition-colors hover:text-fg focus:outline-none"
            title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
          >
            {showPassword ? (
              <EyeOffIcon className="h-4 w-4" />
            ) : (
              <EyeIcon className="h-4 w-4" />
            )}
          </button>
        ) : null}
      </span>

      {error ? (
        <span className="block text-xs font-medium text-brand">{error}</span>
      ) : null}
    </label>
  );
}
