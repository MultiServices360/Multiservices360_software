import { useMemo } from 'react';
import { defaultCountries, parseCountry } from 'react-international-phone';

type CountrySelectProps = {
  value: string;
  onChange: (iso2: string) => void;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

function countryLabel(iso2: string, fallbackName: string): string {
  try {
    const name = new Intl.DisplayNames(['es'], { type: 'region' }).of(
      iso2.toUpperCase(),
    );
    return name ?? fallbackName;
  } catch {
    return fallbackName;
  }
}

/**
 * Country ISO-2 select (e.g. `bo`) using the same country list as WhatsApp input.
 * No extra dependency — reuses `react-international-phone` data.
 */
export function CountrySelect({
  value,
  onChange,
  label = 'País',
  disabled = false,
  id,
  className = '',
}: CountrySelectProps) {
  const options = useMemo(() => {
    const rows = defaultCountries.map((raw) => {
      const parsed = parseCountry(raw);
      const iso2 = parsed.iso2.toLowerCase();
      return {
        iso2,
        label: countryLabel(iso2, parsed.name),
      };
    });
    rows.sort((a, b) => a.label.localeCompare(b.label, 'es'));
    return rows;
  }, []);

  const normalized = (() => {
    const raw = value.trim().toLowerCase() || 'bo';
    return options.some((o) => o.iso2 === raw) ? raw : 'bo';
  })();

  return (
    <label className={['block space-y-1 text-sm', className].filter(Boolean).join(' ')}>
      {label ? <span className="font-medium text-fg">{label}</span> : null}
      <select
        id={id}
        disabled={disabled}
        value={normalized}
        onChange={(e) => onChange(e.target.value.toLowerCase())}
        className="h-10 w-full cursor-pointer rounded-xl border border-border bg-surface px-3 text-sm text-fg outline-none transition focus:border-brand/40 focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {options.map((opt) => (
          <option key={opt.iso2} value={opt.iso2}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
