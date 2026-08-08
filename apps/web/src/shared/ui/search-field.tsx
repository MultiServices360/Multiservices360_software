import type { InputHTMLAttributes } from 'react';

import { TextField } from './text-field';

function IconSearch({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="m16.5 16.5 4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

type SearchFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> & {
  label?: string;
  size?: 'sm' | 'md';
};

export function SearchField({
  label,
  size = 'md',
  className = '',
  ...rest
}: SearchFieldProps) {
  return (
    <TextField
      type="search"
      label={label}
      size={size}
      className={className}
      startAdornment={<IconSearch className="h-4 w-4" />}
      {...rest}
    />
  );
}
