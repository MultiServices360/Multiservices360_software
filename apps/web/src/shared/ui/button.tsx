import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outlineBrand'
  | 'ghost'
  | 'danger';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white hover:brightness-110 disabled:opacity-60',
  secondary:
    'border border-border bg-surface text-fg hover:bg-surface-2 disabled:opacity-60',
  outlineBrand:
    'border border-brand bg-surface text-fg hover:bg-brand-soft disabled:opacity-60',
  ghost:
    'border border-border bg-transparent text-fg-muted hover:bg-surface-2 hover:text-fg disabled:opacity-60',
  danger:
    'bg-red-600 text-white hover:bg-red-700 disabled:opacity-60',
};

/** Explicit variants — no boolean mode props. */
export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex cursor-pointer items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        'disabled:cursor-not-allowed',
        variantClass[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
